"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import { Extension } from "@tiptap/core";
import { useEffect } from "react";
import {
  LuBold,
  LuItalic,
  LuUnderline,
  LuStrikethrough,
  LuHeading1,
  LuHeading2,
  LuHeading3,
  LuList,
  LuListOrdered,
  LuQuote,
  LuLink,
  LuUnlink,
  LuUndo,
  LuRedo,
  LuIndentIncrease,
  LuIndentDecrease,
  LuMinus,
  LuRemoveFormatting,
} from "react-icons/lu";

// Custom TipTap Extension to handle Tab and Shift+Tab key indentation everywhere
const TabIndentExtension = Extension.create({
  name: "tabIndent",
  addKeyboardShortcuts() {
    return {
      Tab: () => {
        // 1. If inside a bullet or ordered list item, sink/indent it
        if (this.editor.can().sinkListItem("listItem")) {
          return this.editor.chain().focus().sinkListItem("listItem").run();
        }
        // 2. Otherwise insert 4 non-breaking spaces for tab indentation
        return this.editor.chain().focus().insertContent("\u00a0\u00a0\u00a0\u00a0").run();
      },
      "Shift-Tab": () => {
        // 1. If inside a bullet or ordered list item, lift/outdent it
        if (this.editor.can().liftListItem("listItem")) {
          return this.editor.chain().focus().liftListItem("listItem").run();
        }
        return false;
      },
    };
  },
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  disabled?: boolean;
  compact?: boolean;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write details, bullet points, headings...",
  minHeight = "180px",
  disabled = false,
  compact = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: compact
          ? false
          : {
              levels: [1, 2, 3],
            },
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
        link: false,
        underline: false,
      }),
      Underline,
      Placeholder.configure({
        placeholder,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline hover:opacity-80",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      TabIndentExtension,
    ],
    content: value || "",
    editable: !disabled,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      // If editor only has an empty paragraph, send empty string
      if (html === "<p></p>" || html.trim() === "") {
        onChange("");
      } else {
        onChange(html);
      }
    },
    immediatelyRender: false,
  });

  // Sync external value changes (e.g. form reset or loading existing product)
  useEffect(() => {
    if (!editor) return;
    const currentHTML = editor.getHTML();
    const normalizedValue = value || "";
    if (
      normalizedValue !== currentHTML &&
      (normalizedValue !== "" || currentHTML !== "<p></p>")
    ) {
      editor.commands.setContent(normalizedValue, { emitUpdate: false });
    }
  }, [value, editor]);

  // Sync disabled state
  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [disabled, editor]);

  if (!editor) {
    return (
      <div
        style={{ minHeight }}
        className="w-full rounded-xl border border-border bg-background/50 p-4 animate-pulse"
      />
    );
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", previousUrl);

    if (url === null) return;

    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  return (
    <div className="w-full rounded-xl border border-border bg-background overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all shadow-2xs">
      {/* ─── Editor Toolbar ─── */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 p-1.5 text-foreground">
        {/* Headings (only if not in compact mode) */}
        {!compact && (
          <>
            <button
              type="button"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
              className={`flex size-7 items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                editor.isActive("heading", { level: 1 })
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title="Heading 1"
              aria-label="Heading 1"
            >
              <LuHeading1 className="size-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
              className={`flex size-7 items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                editor.isActive("heading", { level: 2 })
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title="Heading 2"
              aria-label="Heading 2"
            >
              <LuHeading2 className="size-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
              className={`flex size-7 items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                editor.isActive("heading", { level: 3 })
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title="Heading 3"
              aria-label="Heading 3"
            >
              <LuHeading3 className="size-4" />
            </button>

            <div className="h-4 w-px bg-border mx-1" />
          </>
        )}

        {/* Text Formatting */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("bold")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Bold (Ctrl+B)"
          aria-label="Bold"
        >
          <LuBold className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("italic")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Italic (Ctrl+I)"
          aria-label="Italic"
        >
          <LuItalic className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("underline")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Underline (Ctrl+U)"
          aria-label="Underline"
        >
          <LuUnderline className="size-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("strike")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Strikethrough"
          aria-label="Strikethrough"
        >
          <LuStrikethrough className="size-3.5" />
        </button>

        <div className="h-4 w-px bg-border mx-1" />

        {/* Lists & Indentation */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("bulletList")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Bullet List"
          aria-label="Bullet List"
        >
          <LuList className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("orderedList")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Numbered List"
          aria-label="Numbered List"
        >
          <LuListOrdered className="size-4" />
        </button>

        {/* Indent / Outdent List items or Tab */}
        <button
          type="button"
          onClick={() => {
            if (editor.can().sinkListItem("listItem")) {
              editor.chain().focus().sinkListItem("listItem").run();
            } else {
              editor.chain().focus().insertContent("\u00a0\u00a0\u00a0\u00a0").run();
            }
          }}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          title="Indent / Sub-bullet (Tab key)"
          aria-label="Indent list item"
        >
          <LuIndentIncrease className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().liftListItem("listItem").run()}
          disabled={!editor.can().liftListItem("listItem")}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 transition-colors cursor-pointer"
          title="Outdent / Lift bullet (Shift+Tab key)"
          aria-label="Outdent list item"
        >
          <LuIndentDecrease className="size-4" />
        </button>

        <div className="h-4 w-px bg-border mx-1" />

        {/* Blockquote & Divider */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("blockquote")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Quote Block"
          aria-label="Quote Block"
        >
          <LuQuote className="size-3.5" />
        </button>

        {!compact && (
          <button
            type="button"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            title="Horizontal Divider"
            aria-label="Horizontal Divider"
          >
            <LuMinus className="size-4" />
          </button>
        )}

        {/* Link */}
        <button
          type="button"
          onClick={setLink}
          className={`flex size-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
            editor.isActive("link")
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          title="Add / Edit Link"
          aria-label="Add / Edit Link"
        >
          <LuLink className="size-3.5" />
        </button>

        {editor.isActive("link") && (
          <button
            type="button"
            onClick={() => editor.chain().focus().unsetLink().run()}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            title="Remove Link"
            aria-label="Remove Link"
          >
            <LuUnlink className="size-3.5" />
          </button>
        )}

        <div className="h-4 w-px bg-border mx-1" />

        {/* Clear formatting */}
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().unsetAllMarks().clearNodes().run()
          }
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          title="Clear Formatting"
          aria-label="Clear Formatting"
        >
          <LuRemoveFormatting className="size-3.5" />
        </button>

        {/* Undo / Redo */}
        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 transition-colors cursor-pointer"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <LuUndo className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 transition-colors cursor-pointer"
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <LuRedo className="size-3.5" />
          </button>
        </div>
      </div>

      {/* ─── Editor Area ─── */}
      <div className="p-3">
        <EditorContent
          editor={editor}
          style={{ minHeight }}
          className="product-rich-text focus:outline-none"
        />
      </div>
    </div>
  );
}
