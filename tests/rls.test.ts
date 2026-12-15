// Runs the real migration on an in-memory Postgres (PGlite) with a stub of Supabase's auth schema,
// then checks who can see and change what.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
let db: PGlite;
let course: string, pub: string, asg: string, code: string;

async function as<T = Record<string, unknown>>(uid: string, sql: string): Promise<T[]> {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`);
  return (await db.query<T>(sql)).rows;
}

async function asAnon<T = Record<string, unknown>>(sql: string): Promise<T[]> {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); set role anon;`);
  return (await db.query<T>(sql)).rows;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create role authenticated; create role anon;
    grant usage on schema public, auth to authenticated, anon;
  `);
  await db.exec(readFileSync("supabase/migrations/0001_core.sql", "utf8"));
  // Like a new Supabase project: nothing is granted to the API roles until 0002 runs.
  await db.exec(`revoke execute on all functions in schema public from public;`);
  await db.exec(readFileSync("supabase/migrations/0002_grants.sql", "utf8"));
  await db.exec(`
    insert into auth.users (id, email, raw_user_meta_data) values ('${A}','a@x','{"full_name":"A"}'),('${B}','b@x','{}'),('${C}','c@x','{}');
  `);
  course = (await as<{ id: string }>(A, `insert into courses (name) values ('Calc') returning id`))[0].id;
  pub = (await as<{ id: string }>(A, `insert into courses (name, visibility) values ('Open', 'public') returning id`))[0].id;
  code = (await as<{ code: string }>(A, `select code from course_invites where course_id='${course}'`))[0].code;
  asg = (await as<{ id: string }>(A, `insert into assignments (course_id, title) values ('${course}', 'HW1') returning id`))[0].id;
  await as(A, `insert into assignments (course_id, title) values ('${pub}', 'PubHW')`);
  await as(A, `insert into assignment_status (assignment_id, status) values ('${asg}', 'done')`);
  await as(A, `insert into course_grades (course_id, grade) values ('${course}', 'A')`);
}, 60_000);

describe("signup and ownership", () => {
  it("creates a profile on signup", async () => {
    expect((await as<{ name: string }>(A, `select name from profiles where id='${A}'`))[0].name).toBe("A");
  });
  it("makes the creator the owner", async () => {
    expect((await as<{ role: string }>(A, `select role from course_members where course_id='${course}'`))[0].role).toBe("owner");
  });
});

describe("outsiders", () => {
  it("cannot see a members-only course's assignments", async () => {
    expect(await as(B, `select * from assignments where course_id='${course}'`)).toHaveLength(0);
  });
  it("can see a public course's assignments", async () => {
    expect(await as(B, `select * from assignments where course_id='${pub}'`)).toHaveLength(1);
  });
  it("cannot read invite codes, even of a public course", async () => {
    expect(await as(B, `select code from course_invites`)).toHaveLength(0);
  });
  it("cannot list members of a public course", async () => {
    expect(await as(B, `select * from course_members where course_id='${pub}'`)).toHaveLength(0);
  });
  it("cannot add to a public course", async () => {
    await expect(as(B, `insert into assignments (course_id, title) values ('${pub}', 'x')`)).rejects.toThrow();
  });
  it("cannot join with a bad code", async () => {
    await expect(as(C, `select join_course('nope')`)).rejects.toThrow();
  });
});

describe("members", () => {
  beforeAll(async () => {
    await as(B, `select join_course('${code}')`);
  });
  it("see shared assignments after joining", async () => {
    expect(await as(B, `select * from assignments where course_id='${course}'`)).toHaveLength(1);
  });
  it("cannot see another member's status or grades", async () => {
    expect(await as(B, `select * from assignment_status`)).toHaveLength(0);
    expect(await as(B, `select * from course_grades`)).toHaveLength(0);
  });
  it("can add but not delete others' assignments or edit the course", async () => {
    await as(B, `insert into assignments (course_id, title) values ('${course}', 'HW2')`);
    expect(await as(B, `delete from assignments where id='${asg}' returning id`)).toHaveLength(0);
    expect(await as(B, `update courses set name='x' where id='${course}' returning id`)).toHaveLength(0);
  });
  it("keep their own status separate", async () => {
    await as(B, `insert into assignment_status (assignment_id, status) values ('${asg}', 'doing')`);
    expect((await as<{ status: string }>(A, `select status from assignment_status where assignment_id='${asg}'`))[0].status).toBe("done");
  });
});

describe("visitors who are not signed in", () => {
  it("see public course content only", async () => {
    expect(await asAnon(`select * from assignments where course_id='${pub}'`)).toHaveLength(1);
    expect(await asAnon(`select * from assignments where course_id='${course}'`)).toHaveLength(0);
  });
  it("cannot read personal or member data", async () => {
    await expect(asAnon(`select * from assignment_status`)).rejects.toThrow();
    await expect(asAnon(`select * from course_members`)).rejects.toThrow();
    await expect(asAnon(`select * from course_invites`)).rejects.toThrow();
  });
  it("cannot write or join", async () => {
    await expect(asAnon(`insert into assignments (course_id, title) values ('${pub}', 'x')`)).rejects.toThrow();
    await expect(asAnon(`select join_course('${code}')`)).rejects.toThrow();
  });
});
