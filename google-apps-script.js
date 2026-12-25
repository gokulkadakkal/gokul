/**
 * DealNest India — Free Google Sheets + Telegram Order Backend
 * ------------------------------------------------------------
 * How to set up from your phone (Chrome Desktop Site, 1-time, 5 minutes):
 * 1. Create a new Google Sheet named "Meesho COD Orders".
 * 2. Create 2 tabs named EXACTLY:  Orders   and   Products
 * 3. Put these Row 1 headers in `Orders`:
 *    OrderID | Timestamp | CustomerName | Phone | Address | Pincode | CityState | ProductID | ProductTitle | Qty | TotalPrice | Status | Notes | Tracking
 * 4. Put these Row 1 headers in `Products`:
 *    ID | Title | Category | Price | MRP | Rating | Reviews | Image | Badge | MeeshoCost | MeeshoLink | Active
 * 5. Open Extensions -> Apps Script, delete existing code, paste this file.
 * 6. Open Project Settings -> Script Properties and add:
 *      ADMIN_SECRET    = your-long-secret-password
 *      TELEGRAM_TOKEN  = (optional) token from @BotFather
 *      TELEGRAM_CHAT_ID = (optional) your numeric chat ID from @userinfobot
 * 7. Click Deploy -> New deployment -> Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 8. Copy the /exec Web App URL into config.js -> GOOGLE_SCRIPT_URL.
 */

function getProps() {
  return PropertiesService.getScriptProperties();
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sendTelegram(text) {
  try {
    var props = getProps();
    var token = props.getProperty('TELEGRAM_TOKEN');
    var chatId = props.getProperty('TELEGRAM_CHAT_ID');
    if (!token || !chatId) return;
    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        chat_id: chatId,
        text: text,
        disable_web_page_preview: true
      }),
      muteHttpExceptions: true
    });
  } catch (err) {
    // Ignore alert errors so customer orders always save cleanly
  }
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'products';
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // Public storefront catalog (NEVER returns MeeshoCost or MeeshoLink!)
  if (action === 'products') {
    var pSheet = ss.getSheetByName('Products');
    if (!pSheet) return jsonOut({ ok: true, products: [] });
    var rows = pSheet.getDataRange().getValues();
    var list = [];
    for (var i = 1; i < rows.length; i++) {
      var r = rows[i];
      if (String(r[11] || 'YES').toUpperCase() !== 'YES') continue;
      if (!r[0]) continue;
      list.push({
        id: String(r[0]),
        title: String(r[1]),
        category: String(r[2] || 'kitchen'),
        price: Number(r[3] || 0),
        mrp: Number(r[4] || 0),
        rating: Number(r[5] || 4.5),
        reviews: Number(r[6] || 100),
        image: String(r[7] || ''),
        badge: String(r[8] || '')
      });
    }
    return jsonOut({ ok: true, products: list });
  }

  // Protected Admin endpoint (requires matching ADMIN_SECRET)
  if (action === 'admin_orders') {
    var secret = getProps().getProperty('ADMIN_SECRET') || '';
    if (!secret || e.parameter.secret !== secret) {
      return jsonOut({ ok: false, error: 'Unauthorized' });
    }
    var oSheet = ss.getSheetByName('Orders');
    if (!oSheet) return jsonOut({ ok: true, orders: [] });
    var oRows = oSheet.getDataRange().getValues();
    var orders = [];
    for (var j = 1; j < oRows.length; j++) {
      var o = oRows[j];
      if (!o[0]) continue;
      orders.push({
        orderId: String(o[0]),
        timestamp: String(o[1]),
        name: String(o[2]),
        phone: String(o[3]),
        address: String(o[4]),
        pincode: String(o[5]),
        cityState: String(o[6]),
        productId: String(o[7]),
        productTitle: String(o[8]),
        qty: Number(o[9] || 1),
        total: Number(o[10] || 0),
        status: String(o[11] || 'Pending Verify'),
        notes: String(o[12] || ''),
        tracking: String(o[13] || '')
      });
    }
    return jsonOut({ ok: true, orders: orders.reverse() });
  }

  return jsonOut({ ok: true, message: 'DealNest API active' });
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // Update order status from Admin Panel (requires ADMIN_SECRET)
    if (data.action === 'update_status') {
      var secret = getProps().getProperty('ADMIN_SECRET') || '';
      if (!secret || data.secret !== secret) {
        return jsonOut({ ok: false, error: 'Unauthorized' });
      }
      var sSheet = ss.getSheetByName('Orders');
      var rows = sSheet.getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === String(data.orderId)) {
          sSheet.getRange(i + 1, 12).setValue(String(data.status || 'Pending Verify'));
          if (typeof data.tracking === 'string') {
            sSheet.getRange(i + 1, 14).setValue(data.tracking);
          }
          return jsonOut({ ok: true });
        }
      }
      return jsonOut({ ok: false, error: 'Order not found' });
    }

    // Create a new COD order from the public storefront
    var sheet = ss.getSheetByName('Orders');
    if (!sheet) {
      sheet = ss.insertSheet('Orders');
      sheet.appendRow([
        'OrderID', 'Timestamp', 'CustomerName', 'Phone', 'Address',
        'Pincode', 'CityState', 'ProductID', 'ProductTitle', 'Qty',
        'TotalPrice', 'Status', 'Notes', 'Tracking'
      ]);
    }

    var orderId = String(data.orderId || ('ORD-' + Math.floor(1000 + Math.random() * 9000)));
    var ts = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    sheet.appendRow([
      orderId,
      ts,
      String(data.name || '').slice(0, 120),
      "'" + String(data.phone || '').replace(/\D/g, '').slice(-10),
      String(data.address || '').slice(0, 400),
      "'" + String(data.pincode || '').replace(/\D/g, '').slice(0, 6),
      String(data.cityState || '').slice(0, 120),
      String(data.productId || '').slice(0, 40),
      String(data.productTitle || '').slice(0, 180),
      Number(data.qty || 1),
      Number(data.total || 0),
      'Pending Verify',
      String(data.notes || '').slice(0, 200),
      ''
    ]);

    var msg =
      'NEW COD ORDER: #' + orderId + '\n' +
      'Product: ' + (data.productTitle || '') + ' (x' + (data.qty || 1) + ')\n' +
      'Amount: Rs.' + (data.total || 0) + '\n' +
      'Name: ' + (data.name || '') + '\n' +
      'Phone: ' + (data.phone || '') + '\n' +
      'Pincode: ' + (data.pincode || '') + ' ' + (data.cityState || '') + '\n' +
      'Status: Waiting for WhatsApp Verification';
    sendTelegram(msg);

    return jsonOut({ ok: true, orderId: orderId });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
