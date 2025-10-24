const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Buat bot WhatsApp
async function startBot() {
    console.log('🚀 Starting WhatsApp Bot...');
    
    const { state, saveCreds } = await useMultiFileAuthState('session');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    // Simpan session
    sock.ev.on('creds.update', saveCreds);

    // QR Code & Connection
    sock.ev.on('connection.update', (update) => {
        const { connection, qr } = update;
        if (qr) console.log('📱 Scan QR di WhatsApp > Linked Devices');
        if (connection === 'open') console.log('✅ Bot Connected!');
    });

    // AUTO REPLY SYSTEM
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.key.fromMe) {
            const text = msg.message?.conversation || '';
            const jid = msg.key.remoteJid;
            
            // AUTO BALAS "order"
            if (text.toLowerCase().includes('order')) {
                await sock.sendMessage(jid, { 
                    text: '✅ *ORDER DITERIMA!*\n\nTerima kasih sudah order! Pesanan akan kami proses.\n\n📞 Hubungi admin untuk konfirmasi.' 
                });
                console.log('📦 Auto-reply order terkirim');
            }
            
            // AUTO BALAS "dua"  
            else if (text.toLowerCase().includes('dua')) {
                await sock.sendMessage(jid, { 
                    text: '🔢 *RESPONSE UNTUK "DUA"*\n\nMau order 2 item? Silakan ketik "order" untuk memesan.' 
                });
                console.log('🔢 Auto-reply dua terkirim');
            }
            
            // BALAS OTOMATIS SEMUA PESAN
            else if (text) {
                await sock.sendMessage(jid, { 
                    text: '🤖 *BOT AUTO REPLY*\n\nKetik:\n• "order" - Untuk pesan\n• "dua" - Info quantity 2\n• "menu" - Lihat menu' 
                });
            }
        }
    });
}

// Jalankan bot
startBot();

// Web server
app.get('/', (req, res) => {
    res.send('🤖 WhatsApp Bot Active!');
});

app.listen(PORT, () => {
    console.log(`🌐 Server running on port ${PORT}`);
});