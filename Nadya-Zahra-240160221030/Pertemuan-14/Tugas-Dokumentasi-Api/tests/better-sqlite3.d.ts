declare module "better-sqlite3" {
  export default class Database {
    constructor(filename: string);
    pragma(source: string): unknown;
    exec(source: string): this;
    close(): this;
  }
}
