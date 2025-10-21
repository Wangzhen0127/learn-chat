import OpenAI from "openai";
import { NextRequest } from "next/server";

/**
 * POST 请求处理器
 * 在 Next.js App Router 中，导出的函数名（GET, POST, PUT 等）决定了处理什么 HTTP 方法
 */
// 在 route.ts 中添加 GET 函数
export async function GET(req: NextRequest) {
    try {
        // 从 URL 参数获取 query
        const searchParams = req.nextUrl.searchParams;
        const query = searchParams.get('query') || '你好';
        
        console.log("GET 请求，query:", query);
        
        const openai = new OpenAI({
            apiKey:  process.env.PRIVATE_KEY,
            baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
        });
        
        const response = await openai.chat.completions.create({
            model: "doubao-seed-1-6-251015",
            messages: [{
                role: "user",
                content: query
            }],
            stream: true,
        });
        
        const stream = new ReadableStream({
            async start(controller) { 
                const encoder = new TextEncoder();
                try { 
                    for await (const chunk of response) {
                        const text = chunk.choices[0]?.delta?.content || '';
                        if (text) {
                            const sseMessage = `data: ${JSON.stringify({ content: text })}\n\n`;
                            controller.enqueue(encoder.encode(sseMessage));
                        }
                    }
                    controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                    controller.close();
                } catch(e) {
                    console.error("流处理错误:", e);
                    controller.error(e);
                }
            },
        });
        
        return new Response(stream, {
            status: 200,
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        });
        
    } catch (error) {
        console.error("GET 请求错误:", error);
        return new Response(
            JSON.stringify({ 
                message: "服务器错误",
                error: error instanceof Error ? error.message : "未知错误"
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        // 1. 从请求中获取 FormData（用于文件上传或表单提交）
        const formData = await req.json();
        
        // 2. 在开发环境中打印数据，帮助调试
        console.log("接收到的 FormData:", formData);
        const openai= new OpenAI({
            apiKey: '760537ed-1d05-4d72-85e3-d8bf20346820',
            baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
        });
        const response = await openai.chat.completions.create({
        model: "doubao-seed-1-6-251015",
        messages:[
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: formData.query,
                    }
                ]
            }
        ],
        stream: true,
        });
        const stream = new ReadableStream({
            async start(controller) { 
            const encoder = new TextEncoder();
            try { 
                for await (const chunk of response) {
                        const text = chunk.choices[0]?.delta?.content || '';
                        if(text){
                            const sseMessage = `data: ${JSON.stringify({ content: text })}\n\n`;
                            controller.enqueue(encoder.encode(sseMessage));                        }

                }
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                controller.close();
                
            }
            catch(e){
                console.error("处理请求时出错:", e);
                controller.error(e);
            }
            },
        });
        return new Response(
        stream,
            {
                status: 200,
                headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                },
            }
        );
        
    } catch (error) {
        // 4. 错误处理：捕获并返回错误信息
        console.error("处理请求时出错:", error);
        
        return new Response(
            JSON.stringify({ 
                message: "服务器错误",
                error: error instanceof Error ? error.message : "未知错误"
            }),
            {
                status: 500,
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
    }
}

