import { useState, useRef, useEffect } from 'react';

export default function ChatComponent() {
    const [displayText, setDisplayText] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const eventSourceRef = useRef<EventSource | null>(null);
    const [text,SetText]=useState('')
    const bufferRef = useRef<string>('');
    const animationFrameRef = useRef<number | null>(null);
    

    const updateDisplay = () => {
        if (bufferRef.current) {
            // 每帧显示 1-2 个字符
            const charsToShow = Math.min(2, bufferRef.current.length);
            const toAdd = bufferRef.current.slice(0, charsToShow);
            bufferRef.current = bufferRef.current.slice(charsToShow);
            
            setDisplayText(prev => prev + toAdd);
        }
        
        // 继续下一帧
        if (bufferRef.current || eventSourceRef.current) {
            animationFrameRef.current = requestAnimationFrame(updateDisplay);
        }
    };
    
    const sendMessage = (query: string) => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
        }
        
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        
        setDisplayText('');
        bufferRef.current = '';
        setIsStreaming(true);
        
        const es = new EventSource(`/api/stream?query=${encodeURIComponent(query)}`);
        eventSourceRef.current = es;
        
        // 启动动画循环
        animationFrameRef.current = requestAnimationFrame(updateDisplay);
        
        es.onmessage = (event) => {
            if (event.data === '[DONE]') {
                es.close();
                eventSourceRef.current = null;
                setIsStreaming(false);
                return;
            }
            
            try {
                const data = JSON.parse(event.data);
                bufferRef.current += data.content;
            } catch (error) {
                console.error("解析错误:", error);
            }
        };
        
        es.onerror = (error) => {
            console.error("错误:", error);
            es.close();
            eventSourceRef.current = null;
            setIsStreaming(false);
        };
    };
    
    useEffect(() => {
        return () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, []);
    
    return (
        <div>
        <textarea  value={text} onChange={(e) => SetText(e.target.value)} name="" id="" ></textarea>
            <button 
                onClick={() => sendMessage(text)}
                disabled={isStreaming}
            >
                发送
            </button>
            <div style={{ whiteSpace: 'pre-wrap' }}>
                {displayText}
                {isStreaming && <span className="cursor">|</span>}
            </div>
        </div>
    );
}