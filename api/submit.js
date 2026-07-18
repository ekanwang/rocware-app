export default async function handler(req, res) {
    // 1. 允许跨域请求（安全防线，防止本地调试被卡）
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // 🚀 安全升级：彻底擦除真实网址！改成从 Vercel 系统的后台保险箱里隐式读取
    const LARK_WEBHOOK_URL = process.env.LARK_WEBHOOK_URL;

    // 如果保险箱没配置，直接报错提醒，绝不泄露密码
    if (!LARK_WEBHOOK_URL) {
        return res.status(500).json({ error: 'Vercel 后台未配置 LARK_WEBHOOK_URL 变量！' });
    }

    try {
        // 3. 由 Vercel 服务器替老哥发包给飞书，100% 绕过浏览器 CORS 跨域限制
        const response = await fetch(LARK_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        return res.status(200).json({ success: true, msg: 'Data sent to Lark successfully!' });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}