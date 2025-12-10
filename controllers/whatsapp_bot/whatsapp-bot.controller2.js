const express = require('express');
const qrcode = require('qrcode-terminal');
const cors = require('cors')

const moment = require('moment-timezone');
const bodyParser = require('body-parser');
const { Client, LocalAuth, NoAuth } = require('whatsapp-web.js');

const app = express();
app.use(cors());


app.use(bodyParser.json());
const port = 3000;
const HariIni = new Date()

app.get('/', (req, res) => {
    res.json({message :"Server Jalan"})
})

const untukHatiini = moment(HariIni).tz('Asia/Jakarta').format('DD-MM-YYYY');

console.log(untukHatiini);


const client = new Client({
    puppeteer: {
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
    },
    authStrategy: new LocalAuth(),
});

client.on('qr', (qr) => {
    console.log('QR RECEIVED', qr);
});
client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});
client.on('ready', () => {
    console.log('Client is ready!');
    isClientReady = true;
});
client.on('disconnected', (reason) => {
    console.log('Client was logged out', reason);
    isClientReady = false;
});
let isClientReady = false;
async function KirimPesan(nomor, pesan, nama_driver) {
    await client.sendMessage(nomor, pesan);
    console.log(`Mengirim Ke Nomor`, nomor + " " + nama_driver + " " + pesan + " " + untukHatiini);
}

function checkClientReady(req, res, next) {
    if (!isClientReady) {
        return res.status(503).json({ message: "WhatsApp belum terhubung. Silakan scan QR code." });
    }
    next();
}
app.post('/send-ke-driver', checkClientReady, async (req, res) => {
    const dataArray = req.body;

    if (!Array.isArray(dataArray) || dataArray.length === 0) {
        return res.status(400).json({ message: "Array of data is required" });
    }
    let responses = [];

    for (const data of dataArray) {
        const { nama_driver, kendaraan, berat, qty, koli, ikat, alamat_invoice, sp, tujuan, NomorTelpon } = data;
        if (NomorTelpon) {
            if (NomorTelpon.startsWith("62")) {
                const isiChatWhatsApp = `📢 *Notifikasi SJ Baru ${untukHatiini}* 📆\n\n🔖 Nomor SP: ${sp}\n👤 Nama: ${nama_driver} / ${NomorTelpon}\n🚚 Kendaraan: ${kendaraan}\n⚖️ Berat: ${berat}\n📦 Qty: ${qty}\n📦 Koli: ${koli}\n🔗 Ikat: ${ikat}\n\n📍 Alamat Invoice: ${alamat_invoice}\n\n🎯 Tujuan: ${tujuan}\n\n📲 Jika Belum Memiliki Aplikasi Driver dapat di install di Google Play Store https://play.google.com/store/apps/details?id=com.drivereureka.logistic`;
                await KirimPesan(`${NomorTelpon}@c.us`, isiChatWhatsApp, nama_driver);
                responses.push({ nomor: NomorTelpon, status: "Pesan WhatsApp berhasil dikirim", nama_driver });
            } else {
                return res.status(400).json({ message: "Nomor telepon harus diawali dengan '62'." });
            }
        } else {
            // NomorTelpon is not provided
            responses.push({ nomor: NomorTelpon, status: "Gagal mengirim pesan", error: error.message, nama_driver });
            return res.status(400).json({ message: "Nomor telepon diperlukan." });
        }

        res.json(responses);
    }


});


client.initialize();

app.listen(port, () => {
    console.log(`Server berjalan di port ${port}`);
});
