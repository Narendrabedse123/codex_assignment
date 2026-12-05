const { test } = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 'rice', name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434 }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 'coffee', name: 'Coffee', price: 500, qty: 2, hsn: '0901', gstRate: 18 }
    ],
    expected: { subtotal: 1000, discount: 100, tax: 162, cgst: 81, sgst: 81, total: 1062 }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49 }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 'tea', name: 'Tea', price: 250, qty: 2, hsn: '0902', gstRate: 18 },
      { id: 'coffee', name: 'Coffee', price: 300, qty: 1, hsn: '0901', gstRate: 18 }
    ],
    expected: { subtotal: 800, discount: 0, tax: 144, cgst: 72, sgst: 72, total: 944 }
  }
];

for (const order of orders) {
  test(`CURRENT BEHAVIOUR: invoice figures for #${order.id}`, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total
      },
      order.expected
    );
    assert.deepEqual(
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        cgst: checkoutFigures.cgst,
        sgst: checkoutFigures.sgst,
        total: checkoutFigures.total
      },
      order.expected
    );
  });
}

test('invoice matches checkout totals, including coupon cap and post-discount GST', () => {
  for (const order of orders) {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total
      },
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        cgst: checkoutFigures.cgst,
        sgst: checkoutFigures.sgst,
        total: checkoutFigures.total
      }
    );
  }
});
