import { useRef, useCallback, useEffect, useState, useMemo } from "react";

export interface CodeEditorProps {
    value: string;
    onChange: (value: string) => void;
    language?: string;
    readOnly?: boolean;
    placeholder?: string;
    availableCommands?: { name: string; description: string }[];
}

/**
 * Lightweight code editor with line numbers and basic Python-like highlighting.
 * No heavy dependencies — just a textarea with overlay.
 */
export default function CodeEditor({
    value,
    onChange,
    readOnly = false,
    placeholder = '# Tulis kode Python di sini\n\n',
    availableCommands = [],
}: CodeEditorProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const lineNumbersRef = useRef<HTMLDivElement>(null);
    const [isFocused, setIsFocused] = useState(false);

    // Sync scroll between textarea and line numbers
    const handleScroll = useCallback(() => {
        if (textareaRef.current && lineNumbersRef.current) {
            lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
        }
    }, []);

    // Handle tab key for indentation
    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const textarea = e.currentTarget;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newValue = value.substring(0, start) + '    ' + value.substring(end);
            onChange(newValue);
            // Restore cursor position after React re-render
            requestAnimationFrame(() => {
                textarea.selectionStart = textarea.selectionEnd = start + 4;
            });
        }
        // Auto-indent after colon
        if (e.key === 'Enter') {
            const textarea = e.currentTarget;
            const cursorPos = textarea.selectionStart;
            const textBefore = value.substring(0, cursorPos);
            const currentLine = textBefore.split('\n').pop() || '';
            const indent = currentLine.match(/^\s*/)?.[0] || '';
            const endsWithColon = currentLine.trimEnd().endsWith(':');

            if (indent || endsWithColon) {
                e.preventDefault();
                const newIndent = endsWithColon ? indent + '    ' : indent;
                const newValue = value.substring(0, cursorPos) + '\n' + newIndent + value.substring(textarea.selectionEnd);
                onChange(newValue);
                requestAnimationFrame(() => {
                    const newPos = cursorPos + 1 + newIndent.length;
                    textarea.selectionStart = textarea.selectionEnd = newPos;
                });
            }
        }
    }, [value, onChange]);

    // Line count
    const lineCount = useMemo(() => {
        return Math.max(value.split('\n').length, 10);
    }, [value]);

    return (
        <div className="flex flex-col h-full bg-[#1e1e2e] text-[#cdd6f4] font-mono text-sm rounded-lg overflow-hidden">
            {/* Command Reference Bar */}
            {availableCommands.length > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-2 bg-[#181825] border-b border-white/5 overflow-x-auto">
                    <span className="text-xs text-[#6c7086] mr-1 flex-shrink-0">💡 Commands:</span>
                    {availableCommands.map((cmd) => (
                        <button
                            key={cmd.name}
                            className="text-xs px-2 py-0.5 rounded bg-[#313244] text-[#89b4fa] hover:bg-[#45475a] transition-colors flex-shrink-0 cursor-pointer"
                            onClick={() => {
                                if (!readOnly && textareaRef.current) {
                                    const pos = textareaRef.current.selectionStart;
                                    const newValue = value.substring(0, pos) + cmd.name + value.substring(textareaRef.current.selectionEnd);
                                    onChange(newValue);
                                    requestAnimationFrame(() => {
                                        if (textareaRef.current) {
                                            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = pos + cmd.name.length;
                                            textareaRef.current.focus();
                                        }
                                    });
                                }
                            }}
                            title={cmd.description}
                        >
                            {cmd.name}
                        </button>
                    ))}
                </div>
            )}

            {/* Editor Area */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Line Numbers */}
                <div
                    ref={lineNumbersRef}
                    className="w-12 bg-[#181825] text-[#6c7086] text-right py-3 pr-3 select-none overflow-hidden flex-shrink-0 text-xs leading-[1.625rem]"
                >
                    {Array.from({ length: lineCount }, (_, i) => (
                        <div key={i + 1}>{i + 1}</div>
                    ))}
                </div>

                {/* Textarea */}
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onScroll={handleScroll}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    readOnly={readOnly}
                    spellCheck={false}
                    className={`
            flex-1 bg-transparent text-[#cdd6f4] py-3 px-4 resize-none outline-none
            leading-[1.625rem] text-sm font-mono
            placeholder:text-[#6c7086]
            ${readOnly ? 'cursor-default opacity-80' : ''}
          `}
                    placeholder={placeholder}
                    style={{
                        tabSize: 4,
                    }}
                />

                {/* Focus indicator */}
                {isFocused && (
                    <div className="absolute inset-0 pointer-events-none border-2 border-[#89b4fa]/30 rounded-lg" />
                )}
            </div>

            {/* Status Bar */}
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#181825] border-t border-white/5 text-[10px] text-[#6c7086]">
                <span>Python</span>
                <span>{value.split('\n').length} lines</span>
                {readOnly && <span className="text-[#f38ba8]">READ ONLY</span>}
            </div>
        </div>
    );
}
