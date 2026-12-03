const StoreSetting = require('../models/StoreSetting');

const escapeHtml = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const getTelegramConfig = async () => {
  const dbSetting = await StoreSetting.findOne({ key: 'main' });
  const botToken = dbSetting?.telegramBotToken?.trim() || process.env.TELEGRAM_BOT_TOKEN?.trim() || '';
  const chatId = dbSetting?.telegramChatId?.trim() || process.env.TELEGRAM_CHAT_ID?.trim() || '';
  return {
    botToken,
    chatId,
    enabled: dbSetting ? dbSetting.telegramEnabled : true,
    notifyOnNewOrder: dbSetting ? dbSetting.notifyOnNewOrder : true,
    notifyOnStatusChange: dbSetting ? dbSetting.notifyOnStatusChange : true,
    notifyOnMessage: dbSetting ? dbSetting.notifyOnMessage : true,
  };
};

const sendTelegramMessage = async (htmlText, overrideCreds = null) => {
  try {
    const cfg = overrideCreds || (await getTelegramConfig());
    if (!cfg.enabled && !overrideCreds) return { sent: false, reason: 'disabled' };
    if (!cfg.botToken || !cfg.chatId) {
      return { sent: false, reason: 'missing_credentials' };
    }

    const url = `https://api.telegram.org/bot${cfg.botToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: cfg.chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const data = await response.json();
    if (!data.ok) {
      console.error('Telegram API Error:', data.description);
      return { sent: false, reason: data.description };
    }
    return { sent: true, messageId: data.result?.message_id };
  } catch (error) {
    console.error('Telegram Send Error:', error.message);
    return { sent: false, reason: error.message };
  }
};

const notifyNewOrder = async (order) => {
  const cfg = await getTelegramConfig();
  if (!cfg.enabled || !cfg.notifyOnNewOrder || !cfg.botToken || !cfg.chatId) return;

  const itemsText = order.items
    .map((i) => `• <b>${i.qty}×</b> ${escapeHtml(i.name)} — ${Number(i.price * i.qty).toLocaleString()} EGP`)
    .join('\n');

  const msg = [
    `🛍️ <b>NEW ORDER RECEIVED — Hojayira Scents</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `🆔 <b>Order:</b> <code>${escapeHtml(order.orderNumber)}</code>`,
    `👤 <b>Client:</b> ${escapeHtml(order.shippingAddress.fullName)}`,
    `📞 <b>Phone:</b> ${escapeHtml(order.shippingAddress.phone)}`,
    `📍 <b>Address:</b> ${escapeHtml(order.shippingAddress.street)}, ${escapeHtml(order.shippingAddress.city)}`,
    `💳 <b>Payment:</b> ${escapeHtml(order.paymentMethod)}`,
    ``,
    `<b>Fragrances:</b>`,
    itemsText,
    ``,
    `💰 <b>Total:</b> <b>${Number(order.totalAmount).toLocaleString()} EGP</b>`,
    order.shippingAddress.notes ? `📝 <b>Notes:</b> ${escapeHtml(order.shippingAddress.notes)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  await sendTelegramMessage(msg, cfg);
};

const notifyOrderStatusChange = async (order, previousStatus) => {
  const cfg = await getTelegramConfig();
  if (!cfg.enabled || !cfg.notifyOnStatusChange || !cfg.botToken || !cfg.chatId) return;

  const statusEmoji =
    {
      Pending: '⏳',
      Confirmed: '✅',
      Handcrafted: '✨',
      'In Transit': '🚚',
      Delivered: '🎉',
      Cancelled: '❌',
    }[order.status] || '📦';

  const msg = [
    `${statusEmoji} <b>ORDER STATUS UPDATED</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `🆔 <b>Order:</b> <code>${escapeHtml(order.orderNumber)}</code>`,
    `🔄 <b>Status:</b> ${escapeHtml(previousStatus)} ➜ <b>${escapeHtml(order.status)}</b>`,
    `👤 <b>Client:</b> ${escapeHtml(order.shippingAddress.fullName)} (${escapeHtml(order.shippingAddress.phone)})`,
    `📍 <b>City:</b> ${escapeHtml(order.shippingAddress.city)}`,
    `💰 <b>Total:</b> ${Number(order.totalAmount).toLocaleString()} EGP`,
  ].join('\n');

  await sendTelegramMessage(msg, cfg);
};

const notifyContactMessage = async (contact) => {
  const cfg = await getTelegramConfig();
  if (!cfg.enabled || !cfg.notifyOnMessage || !cfg.botToken || !cfg.chatId) return;

  const msg = [
    `📩 <b>NEW CONCIERGE MESSAGE</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `👤 <b>From:</b> ${escapeHtml(contact.name)}`,
    `✉️ <b>Email:</b> ${escapeHtml(contact.email)}`,
    `🏷️ <b>Subject:</b> ${escapeHtml(contact.subject)}`,
    ``,
    `💬 <b>Message:</b>`,
    escapeHtml(contact.message),
  ].join('\n');

  await sendTelegramMessage(msg, cfg);
};

module.exports = {
  getTelegramConfig,
  sendTelegramMessage,
  notifyNewOrder,
  notifyOrderStatusChange,
  notifyContactMessage,
};
