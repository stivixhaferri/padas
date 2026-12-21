"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** WYSIWYG editor. `value` is only read when mounted, so give it a `key` per document and language. */
export function RichText({ value, onChange, id }: { value: string; onChange: (html: string) => void; id?: string }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, link: { openOnClick: false } }),
    ],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(id && { id }),
        role: "textbox",
        "aria-multiline": "true",
        class: "prose-editor min-h-64 max-h-[60svh] overflow-y-auto px-4 py-3 outline-none",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });
  return (
    <div className="rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();
  const tools: { label: string; icon: LucideIcon; on?: boolean; disabled?: boolean; run: () => void }[] = [
    { label: "Heading", icon: Heading2, on: active.h2, run: () => run().toggleHeading({ level: 2 }).run() },
    { label: "Small heading", icon: Heading3, on: active.h3, run: () => run().toggleHeading({ level: 3 }).run() },
    { label: "Bold", icon: Bold, on: active.bold, run: () => run().toggleBold().run() },
    { label: "Italic", icon: Italic, on: active.italic, run: () => run().toggleItalic().run() },
    { label: "Bullet list", icon: List, on: active.ul, run: () => run().toggleBulletList().run() },
    { label: "Numbered list", icon: ListOrdered, on: active.ol, run: () => run().toggleOrderedList().run() },
    { label: "Quote", icon: Quote, on: active.quote, run: () => run().toggleBlockquote().run() },
    { label: "Divider", icon: Minus, run: () => run().setHorizontalRule().run() },
    { label: "Undo", icon: Undo2, disabled: !active.undo, run: () => run().undo().run() },
    { label: "Redo", icon: Redo2, disabled: !active.redo, run: () => run().redo().run() },
  ];
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      // Keep the cursor in the text when a button is pressed.
      onMouseDown={(e) => {
        if (e.target instanceof Element && e.target.closest("button")) e.preventDefault();
      }}
      className="flex flex-wrap gap-0.5 border-b p-1">
      {tools.map(({ label, icon: Icon, on, disabled, run: act }) => (
        <Button
          key={label}
          type="button"
          size="icon-sm"
          variant="ghost"
          title={label}
          aria-label={label}
          aria-pressed={on}
          disabled={disabled}
          onClick={act}
          className={cn(on && "bg-muted")}
        >
          <Icon />
        </Button>
      ))}
      <LinkTool key={active.href} editor={editor} href={active.href} on={active.link} />
    </div>
  );
}

function LinkTool({ editor, href, on }: { editor: Editor; href: string; on: boolean }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(href);
  const apply = (next: string) => {
    const chain = editor.chain().focus().extendMarkRange("link");
    if (next.trim()) chain.setLink({ href: next.trim() }).run();
    else chain.unsetLink().run();
    setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button type="button" size="icon-sm" variant="ghost" title="Link" aria-label="Link" className={cn(on && "bg-muted")} />}
      >
        <Link2 />
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="flex gap-2">
          <Input
            aria-label="Link address"
            placeholder="https://… or /contact"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              apply(url);
            }}
          />
          <Button type="button" onClick={() => apply(url)}>
            Apply
          </Button>
        </div>
        {on && (
          <Button type="button" variant="ghost" size="sm" onClick={() => apply("")}>
            Remove link
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
