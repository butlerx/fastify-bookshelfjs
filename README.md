# Fastify BookshelfJS Plugin

Bookshelf.js is a Javascript ORM built on top of knex.js. This plugin adds a shared bookshelf object to fastify that can
be accessed from anywhere.

## Requirements

- Node.js 22 or later
- fastify 5 (install it in your app; the plugin declares it as a peer dependency)

knex 3 and bookshelf 1.x are installed as dependencies of this plugin.

## Installation

```
$ npm install fastify fastify-bookshelfjs

# Then add the driver for your database:
$ npm install pg
$ npm install sqlite3
$ npm install mysql2
$ npm install mssql
$ npm install oracledb
```

## Usage

```javascript
const bookshelf = require('fastify-bookshelfjs');

fastify.register(bookshelf, {
  client: 'pg',
  connection: {
    host: '127.0.0.1',
    user: 'your_database_user',
    password: 'your_database_password',
    database: 'myapp_test',
  },
});

fastify.get('/', (request, reply) => {
  console.log(fastify.bookshelf); // bookshelf object
});
```

Registration runs a test query against the database, so a connection problem fails `fastify.ready()` instead of the
first request.

## Further reading

Bookshelf used knex.js refer to [knexjs docs](https://knexjs.org/guide/#configuration-options) for connection options.

[Bookshelf Docs](https://bookshelfjs.org/)

## Development

The toolchain is managed with [mise](https://mise.jdx.dev/). The `.mise.toml` file lists Node, pnpm and the other tools,
and its `[tasks]` section holds the common commands.

```
$ mise install
$ mise run install
$ mise run test
$ mise run check
$ mise run hooks   # install the git hooks, once per clone
```

## Upgrading from 2.x

- fastify 5 is required. fastify 3 and 4 are end of life and no longer supported.
- knex 0.x is replaced by knex 3. The plugin passes its options straight to `knex()`, but check the
  [knex 3 release notes](https://github.com/knex/knex/releases) for changes that affect your own queries.
- Node.js 22 or later is required.

## License

Licensed under [MIT](./LICENSE).
