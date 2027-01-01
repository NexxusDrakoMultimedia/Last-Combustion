# 4. TypeScript 7.1 to type-check, TypeScript 6 for ESLint

- Status: accepted
- Date: 2027-01-02
- Supersedes: [ADR 0003](0003-typescript-6-for-now.md)

## Context

TypeScript 7 is a native compiler and replaced the compiler API that `typescript-eslint` reads. `typescript-eslint` 8.79.0 has an experimental native backend for TypeScript 7.1, and still needs TypeScript 6 installed.

## Decision

Run the two side by side, the way [Microsoft describes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/):

- `@typescript/native` is an alias for `typescript` 7.1. It provides `tsc`, which `pnpm typecheck` and `pnpm build` run.
- `typescript` is an alias for `@typescript/typescript6`. It gives ESLint the TypeScript 6 API, and its only command is `tsc6`.

ESLint keeps its stable TypeScript 6 backend. The experimental native backend is not turned on.

## Consequences

Type-checking and builds use TypeScript 7.1, while linting still reads the code with TypeScript 6, so the two can disagree in rare cases. Keep `@typescript/native` within the range `typescript-eslint` accepts (`~7.1` today).

## To do: finish the move when ESLint fully supports TypeScript 7

This setup is temporary. `tests/tooling/typescript7.test.ts` fails once the installed `typescript-eslint` accepts a TypeScript newer than 6, so an update that brings the support cannot slip past. Check these then:

- [typescript-eslint 13496](https://github.com/typescript-eslint/typescript-eslint/issues/13496): TypeScript 6 is no longer required beside TypeScript 7.
- [typescript-eslint 13151](https://github.com/typescript-eslint/typescript-eslint/issues/13151): the native backend is hardened and no longer experimental.

When both are released:

1. Set `typescript` back to the plain package at 7.x and remove the `@typescript/native` alias.
2. Turn on the native backend in `eslint.config.js`, as the `typescript-eslint` documentation then describes.
3. Replace this record and remove the TypeScript note in `AGENTS.md`.
