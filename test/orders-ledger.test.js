'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function datedOrders() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

test('orders.list sorts mixed DD/MM/YYYY dates newest first', function () {
  assert.deepEqual(orders.list(datedOrders()).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('orders.list applies YYYY-MM-DD picker bounds to DD/MM/YYYY order dates', function () {
  var db = datedOrders();
  assert.deepEqual(orders.list(db, { from: '2022-01-30' }).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
  assert.deepEqual(orders.list(db, { to: '2022-03-15' }).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey rearranges picker dates and otherwise preserves trimmed text', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 30/01/2022 '), '30/01/2022');
  assert.equal(dates.normalizeDateKey('2022-3-5'), '5/3/2022');
  assert.equal(dates.normalizeDateKey(''), '');
  assert.equal(dates.normalizeDateKey(null), '');
});

function settlementDb() {
  return {
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    nextSettlementId: 1,
    settlements: []
  };
}

test('CURRENT BEHAVIOUR: ledger.recordSettlement subtracts a numeric settlement from the balance', function () {
  var result = ledger.recordSettlement(settlementDb(), 7, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.settlement.amount, 500);
});

test('ledger.recordSettlement treats a string amount as a number', function () {
  var result = ledger.recordSettlement(settlementDb(), 7, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('ledger.recordSettlement rejects zero, negative, and nonnumeric amounts', function () {
  var zeroDb = settlementDb();
  var negativeDb = settlementDb();
  var invalidDb = settlementDb();

  assert.deepEqual(ledger.recordSettlement(zeroDb, 7, 0), {
    ok: false, error: 'Settlement amount must be greater than zero'
  });
  assert.deepEqual(ledger.recordSettlement(negativeDb, 7, -1), {
    ok: false, error: 'Settlement amount must be greater than zero'
  });

  var invalid = ledger.recordSettlement(invalidDb, 7, 'not-a-number');
  assert.deepEqual(invalid, {
    ok: false, error: 'Settlement amount must be greater than zero'
  });
});


test('orders and ledger use real calendar dates and numeric settlement amounts', function () {
  var db = datedOrders();
  assert.deepEqual(orders.list(db).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-12-31' }).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022'
  ]);

  var settlement = ledger.recordSettlement(settlementDb(), 7, '500', 'cash');
  assert.equal(settlement.customer.balance, 732.01);
  assert.equal(settlement.customer.totalSettled, 1700);
  assert.equal(ledger.recordSettlement(settlementDb(), 7, 'not-a-number').ok, false);
});
