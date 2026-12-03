const mongoose = require('mongoose');

const storeSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    // Telegram credentials & preferences
    telegramBotToken: { type: String, default: '' },
    telegramBotUsername: { type: String, default: '' },
    telegramChatId: { type: String, default: '' },
    telegramAccountLabel: { type: String, default: '' },
    telegramEnabled: { type: Boolean, default: true },
    notifyOnNewOrder: { type: Boolean, default: true },
    notifyOnStatusChange: { type: Boolean, default: true },
    notifyOnMessage: { type: Boolean, default: true },

    // Editable Site Info, Contact, Socials & Shipping Pricing
    siteInfo: { type: mongoose.Schema.Types.Mixed, default: undefined },
    // Editable Home Images
    homeMedia: { type: mongoose.Schema.Types.Mixed, default: undefined },
    // Editable Home Collections Cards
    homeCollections: { type: [mongoose.Schema.Types.Mixed], default: undefined },
    // Editable Products Page Filters (Categories, Families, Price Ranges)
    shopFilters: { type: mongoose.Schema.Types.Mixed, default: undefined },
    // Editable Customer Care Policies (Shipping, Returns, Privacy, FAQ)
    careContent: { type: mongoose.Schema.Types.Mixed, default: undefined },
    // Editable Bilingual Page Copy Overrides ({ en: {...}, ar: {...} })
    translations: { type: mongoose.Schema.Types.Mixed, default: () => ({ en: {}, ar: {} }) },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('StoreSetting', storeSettingSchema);
