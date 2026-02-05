const url = "https://api.mingdao.com/mcp?HAP-Appkey=42b170d24402c80b&HAP-Sign=NmVkZjNmNjBmNzVhZjhhMDc4ZmQxYWNkMTVjNDQ0NWMxMzI0ZTczOWQ3ZGZkNDhhMjU1ZjAyYTZhMDFiMTY2ZQ==";

async function callMcp(method, params = {}) {
    console.log(`\n>>> 发起请求: ${method}`);
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                jsonrpc: "2.0",
                method: method,
                params: params,
                id: Math.floor(Math.random() * 1000)
            })
        });
        const text = await response.text();
        console.log(`<<< 状态码: ${response.status}`);
        console.log(`<<< 响应文本: ${text}`);
        if (!text) return null;
        return JSON.parse(text);
    } catch (error) {
        console.error(`!!! 失败 ${method}:`, error.message);
        return null;
    }
}

async function run() {
    console.log("--- 第一步: MCP 初始化握手 ---");
    const initResult = await callMcp("initialize", {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: { name: "antigravity", version: "1.0.0" }
    });

    if (initResult) {
        console.log("--- 第二步: 获取工具列表 ---");
        await callMcp("listTools");
    } else {
        console.log("初始化失败，跳过获取列表。");
    }
}

run();
