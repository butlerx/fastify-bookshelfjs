const fastifyV5 = require('fastify');
const fastifyV4 = require('fastify-v4');
const { test } = require('tap');

// CI runs the suite once per fastify major; both are locked in devDependencies.
const fastify = process.env.FASTIFY_MAJOR === '4' ? fastifyV4 : fastifyV5;
const bookshelf = require('..');

const sqlite = {
  client: 'sqlite3',
  useNullAsDefault: true,
  connection: {
    filename: ':memory:',
  },
};

const build = async (t, options = sqlite) => {
  const app = fastify();
  await app.register(bookshelf, options);
  t.teardown(async () => {
    await app.bookshelf.knex.destroy();
    await app.close();
  });
  return app;
};

test('fastify.bookshelf should be decorated after ready', async (t) => {
  const app = await build(t);
  t.ok(app.bookshelf, 'fastify.bookshelf exists');
  t.equal(typeof app.bookshelf.Model, 'function', 'exposes the bookshelf Model constructor');
});

test('bookshelf.knex should be able to query', async (t) => {
  const app = await build(t);
  const { knex } = app.bookshelf;
  const rows = await knex.select(knex.raw('1 as value'));
  t.equal(rows[0].value, 1, 'query returns the selected value');
});

test('bookshelf models should read and write through the plugin', async (t) => {
  const app = await build(t);
  const orm = app.bookshelf;
  await orm.knex.schema.createTable('books', (table) => {
    table.increments('id');
    table.string('title');
  });
  const Book = orm.Model.extend({ tableName: 'books' });

  const saved = await new Book({ title: 'Dune' }).save();
  t.equal(saved.get('title'), 'Dune', 'model saves a row');

  const fetched = await new Book({ id: saved.id }).fetch();
  t.equal(fetched.get('title'), 'Dune', 'model fetches the saved row');
});

test('a route handler should share the same bookshelf instance', async (t) => {
  const app = await build(t);
  app.get('/status', async () => {
    const { knex } = app.bookshelf;
    const [row] = await knex.select(knex.raw("'ok' as status"));
    return row;
  });
  await app.ready();
  const res = await app.inject({ method: 'GET', url: '/status' });
  t.equal(res.statusCode, 200, 'route responds');
  t.same(res.json(), { status: 'ok' }, 'route queried through fastify.bookshelf');
});

test('registration should fail when the database cannot be opened', async (t) => {
  const app = fastify();
  t.teardown(() => app.close());
  app.register(bookshelf, {
    client: 'sqlite3',
    useNullAsDefault: true,
    connection: {
      filename: '/nonexistent-directory/fastify-bookshelfjs.sqlite',
    },
  });
  await t.rejects(app.ready(), 'ready rejects with a connection error');
});
