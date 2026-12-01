import test from 'node:test';
import assert from 'node:assert/strict';
import { getPrice, getDuration, formatPrice, getMoscowNow, validateRequest, getAvailableSlots } from '../shared/core.mjs';
import { services, carClasses, promotions, reviews } from '../shared/content.mjs';

const now = new Date('2026-12-01T06:00:00Z'); // 09:00 in Moscow.
const booking = (changes = {}) => ({
  type: 'booking', serviceId: 'wash-hand', carClass: 'sedan',
  date: '2026-12-01', time: '10:00', name: 'Иван',
  phone: '+7 (926) 955-20-30', comment: '', consent: true, website: '', ...changes,
});
const certificate = (changes = {}) => ({
  type: 'certificate', certificateMode: 'amount', amount: 3000,
  recipient: 'Мария', name: 'Иван', phone: '89269552030',
  comment: '', consent: true, website: '', ...changes,
});

test('calculator uses the selected class price and rejects unavailable selections', () => {
  assert.equal(getPrice('wash-contactless'), 800);
  assert.equal(getPrice('wash-contactless', 'suv'), 1200);
  assert.equal(getPrice('missing', 'sedan'), 0);
  assert.equal(getPrice('wash-contactless', 'truck'), 0);
  assert.equal(getDuration('wash-hand', 'sedan'), 60);
  assert.equal(getDuration('missing'), 0);
  assert.equal(getDuration('wash-hand', 'truck'), 0);
  assert.equal(formatPrice(12500).replace(/\s/g, ' '), '12 500 ₽');
  assert.equal(formatPrice(Number.NaN), '—');
});

test('every configured service can be priced and scheduled for each class', () => {
  for (const service of services) for (const car of carClasses) {
    assert.ok(getPrice(service.id, car.id) > 0);
    assert.ok(getDuration(service.id, car.id) > 0);
    assert.ok(getDuration(service.id, car.id) <= 600);
  }
  assert.ok(promotions.every(item => item.demo === true));
  assert.deepEqual(reviews, []);
});

test('Moscow date and hours are independent of the machine timezone', () => {
  assert.deepEqual(getMoscowNow(new Date('2026-12-01T21:15:00Z')), {
    date: '2026-12-02', time: '00:15', minutes: 15, open: false,
  });
  assert.equal(getMoscowNow(new Date('2026-12-01T07:00:00Z')).open, true);
  assert.equal(getMoscowNow(new Date('2026-12-01T17:00:00Z')).open, false);
});

test('valid booking passes and requires explicit personal data consent', () => {
  assert.deepEqual(validateRequest(booking(), now), {});
  for (const consent of [false, 'true', 1, undefined]) {
    assert.ok(validateRequest(booking({ consent }), now).consent);
  }
  assert.ok(validateRequest(booking({ website: 'spam' }), now).website);
  assert.ok(validateRequest({ type: 'unknown' }, now).type);
  assert.ok(validateRequest(null, now).type);
});

test('phone validation accepts Russian numbers only with exactly eleven digits', () => {
  for (const phone of ['+7 (926) 955-20-30', '89269552030', '+79269552030']) {
    assert.equal(validateRequest(booking({ phone }), now).phone, undefined);
  }
  for (const phone of ['9269552030', '+19269552030', '+792695520300', 'abc79269552030', '', 79269552030]) {
    assert.ok(validateRequest(booking({ phone }), now).phone);
  }
});

test('booking rejects unknown choices and missing mobile address', () => {
  assert.ok(validateRequest(booking({ serviceId: 'missing' }), now).serviceId);
  assert.ok(validateRequest(booking({ carClass: 'truck' }), now).carClass);
  assert.ok(validateRequest(booking({ serviceId: 'mobile' }), now).address);
  assert.deepEqual(validateRequest(booking({ serviceId: 'mobile', address: 'Шаховская, ул. Садовая, 12' }), now), {});
});

test('booking date rejects impossible days, past dates and dates beyond ninety days', () => {
  for (const date of ['2026-02-30', '2026-13-01', '2026-12-1', '2026-11-30', '2027-03-02', '']) {
    assert.ok(validateRequest(booking({ date }), now).date, date);
  }
  assert.equal(validateRequest(booking({ date: '2027-03-01' }), now).date, undefined);
  assert.ok(validateRequest(booking({ date: '2028-02-30' }), new Date('2028-02-01T06:00:00Z')).date);
  assert.equal(validateRequest(booking({ date: '2028-02-29' }), new Date('2028-02-01T06:00:00Z')).date, undefined);
});

test('booking times follow the half hour grid and must finish during business hours', () => {
  for (const time of ['09:30', '10:15', '19:30', '20:00', '25:00', '10:0', '']) {
    assert.ok(validateRequest(booking({ time }), now).time, time);
  }
  assert.equal(validateRequest(booking({ time: '19:00' }), now).time, undefined);
  assert.equal(validateRequest(booking({ serviceId: 'film', time: '10:00' }), now).time, undefined);
  assert.ok(validateRequest(booking({ serviceId: 'film', time: '10:30' }), now).time);
});

test('a started slot is already past even during the same minute', () => {
  const afterTen = new Date('2026-12-01T07:00:01Z');
  assert.ok(validateRequest(booking(), afterTen).time);
  assert.equal(validateRequest(booking({ time: '10:30' }), afterTen).time, undefined);
});

test('form text fields have practical size limits and do not coerce objects', () => {
  for (const name of ['', ' ', 'Я', 'я'.repeat(81), {}]) {
    assert.ok(validateRequest(booking({ name }), now).name);
  }
  assert.ok(validateRequest(booking({ comment: 'я'.repeat(1001) }), now).comment);
  assert.ok(validateRequest(booking({ comment: {} }), now).comment);
});

test('whitespace padding cannot bypass form text length limits', () => {
  assert.ok(validateRequest(booking({ name: 'Иван' + ' '.repeat(80) }), now).name);
  assert.ok(validateRequest(booking({ comment: ' '.repeat(1001) }), now).comment);
  assert.ok(validateRequest(booking({ serviceId: 'mobile', address: 'Шаховская' + ' '.repeat(300) }), now).address);
});

test('certificates validate amount or service without requiring a booking time', () => {
  assert.deepEqual(validateRequest(certificate(), now), {});
  assert.deepEqual(validateRequest(certificate({ amount: 1000 }), now), {});
  for (const amount of [999, 0, 'abc', Infinity, {}, '1e4']) {
    assert.ok(validateRequest(certificate({ amount }), now).amount);
  }
  assert.deepEqual(validateRequest(certificate({ certificateMode: 'service', serviceId: 'polish', amount: '' }), now), {});
  assert.ok(validateRequest(certificate({ certificateMode: 'service', serviceId: 'missing' }), now).serviceId);
  assert.ok(validateRequest(certificate({ certificateMode: 'unknown' }), now).certificateMode);
  assert.ok(validateRequest(certificate({ recipient: 'я'.repeat(81) }), now).recipient);
});

test('slots respect closing time and exclude time already elapsed in Moscow', () => {
  const slots = getAvailableSlots({ date: '2026-12-01', serviceId: 'wash-hand', now });
  assert.equal(slots[0], '10:00');
  assert.equal(slots.at(-1), '19:00');
  assert.equal(slots.length, 19);
  assert.equal(getAvailableSlots({ date: '2026-12-01', serviceId: 'wash-hand', now: new Date('2026-12-01T09:00:01Z') })[0], '12:30');
  assert.deepEqual(getAvailableSlots({ date: '2026-11-30', serviceId: 'wash-hand', now }), []);
  assert.deepEqual(getAvailableSlots({ date: '2027-03-02', serviceId: 'wash-hand', now }), []);
  assert.deepEqual(getAvailableSlots({ date: '2026-12-01', serviceId: 'missing', now }), []);
  assert.deepEqual(getAvailableSlots({ date: '2026-12-01', serviceId: 'wash-hand', carClass: 'truck', now }), []);
  assert.deepEqual(getAvailableSlots({ date: '2026-02-30', serviceId: 'wash-hand', now }), []);
  assert.deepEqual(getAvailableSlots({ date: '2026-12-01', serviceId: 'film', now }), ['10:00']);
});

test('slots cannot overlap an occupied interval but can meet at its boundary', () => {
  const bookings = [{ date: '2026-12-01', time: '11:00', duration: 60, status: 'pending' }];
  const slots = getAvailableSlots({ date: '2026-12-01', serviceId: 'wash-hand', bookings, now });
  assert.ok(slots.includes('10:00'));
  assert.ok(!slots.includes('10:30'));
  assert.ok(!slots.includes('11:00'));
  assert.ok(!slots.includes('11:30'));
  assert.ok(slots.includes('12:00'));
});

test('cancelled and other dates do not occupy a bay; failed delivery and mobile do', () => {
  const bookings = [
    { date: '2026-12-01', time: '10:00', duration: 60, status: 'cancelled' },
    { date: '2026-12-02', time: '10:00', duration: 600, status: 'confirmed' },
    { date: '2026-12-01', time: '12:00', duration: 60, status: 'delivery_failed' },
    { date: '2026-12-01', time: '14:00', duration: 120, status: 'confirmed', serviceId: 'mobile' },
  ];
  const slots = getAvailableSlots({ date: '2026-12-01', serviceId: 'wash-hand', bookings, now });
  assert.ok(slots.includes('10:00'));
  assert.ok(!slots.includes('12:00'));
  assert.ok(!slots.includes('14:00'));
  assert.ok(!slots.includes('15:30'));
  assert.ok(slots.includes('16:00'));
});
