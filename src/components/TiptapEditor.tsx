import { useCallback, useEffect, useMemo, useRef } from 'react'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  CodeBlock,
  Heading,
  List,
  TodoList,
  BlockQuote,
  HorizontalLine,
  Link,
  AutoLink,
  Image,
  ImageToolbar,
  ImageCaption,
  ImageStyle,
  ImageResize,
  ImageUpload,
  Base64UploadAdapter,
  PictureEditing,
  Table,
  TableToolbar,
  Alignment,
  FontFamily,
  FontSize,
  FontColor,
  FontBackgroundColor,
  Undo,
  type Editor as CKEditorInstance,
  type EditorConfig,
} from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'
import LineHeightPlugin from './LineHeightPlugin'

type Props = {
  content: string
  editable?: boolean
  onChange: (html: string) => void | Promise<void>
}

const SAVE_DEBOUNCE_MS = 700

export default function TiptapEditor({ content, editable = true, onChange }: Props) {
  const editorRef = useRef<CKEditorInstance | null>(null)
  const timerRef = useRef<number | null>(null)
  const pendingHtmlRef = useRef<string | null>(null)
  const lastSentHtmlRef = useRef(content || '<p></p>')
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    lastSentHtmlRef.current = content || '<p></p>'
  }, [content])

  const flushChange = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    const html = pendingHtmlRef.current
    if (html === null || html === lastSentHtmlRef.current) return
    pendingHtmlRef.current = null
    lastSentHtmlRef.current = html
    void onChangeRef.current(html)
  }, [])

  const scheduleChange = useCallback((html: string) => {
    pendingHtmlRef.current = html
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      flushChange()
    }, SAVE_DEBOUNCE_MS)
  }, [flushChange])

  useEffect(() => {
    return () => {
      flushChange()
    }
  }, [flushChange])

  const config = useMemo<EditorConfig>(
    () => ({
      licenseKey: 'GPL',
      plugins: [
        Essentials,
        Paragraph,
        Bold,
        Italic,
        Underline,
        Strikethrough,
        Code,
        CodeBlock,
        Heading,
        List,
        TodoList,
        BlockQuote,
        HorizontalLine,
        Link,
        AutoLink,
        Image,
        ImageToolbar,
        ImageCaption,
        ImageStyle,
        ImageResize,
        ImageUpload,
        Base64UploadAdapter,
        PictureEditing,
        Table,
        TableToolbar,
        Alignment,
        FontFamily,
        FontSize,
        FontColor,
        FontBackgroundColor,
        LineHeightPlugin,
        Undo,
      ],
      toolbar: {
        shouldNotGroupWhenFull: false,
        items: [
          'undo', 'redo',
          '|',
          'heading',
          '|',
          'fontFamily', 'fontSize', 'lineHeight',
          '|',
          'bold', 'italic', 'underline', 'strikethrough',
          '|',
          'fontColor', 'fontBackgroundColor',
          '|',
          'bulletedList', 'numberedList',
          '|',
          'alignment',
          '|',
          {
            label: '更多',
            withText: true,
            items: [ 'blockQuote', 'insertTable', 'link', 'uploadImage', 'code', 'todoList', 'outdent', 'indent', 'codeBlock', 'horizontalLine' ]
          }
        ],
      },


      fontFamily: {
        options: [
          'default',
          'Arial, Helvetica, sans-serif',
          'Verdana, Geneva, sans-serif',
          'Tahoma, Geneva, sans-serif',
          'Trebuchet MS, Helvetica, sans-serif',
          'Times New Roman, Times, serif',
          'Georgia, serif',
          'Courier New, Courier, monospace',
          'Lucida Sans Unicode, Lucida Grande, sans-serif'
        ],
        supportAllValues: true,
      },
      fontSize: {
        options: [10, 12, 14, 'default', 18, 20, 22, 24, 28, 32],
        supportAllValues: true,
      },

      table: {
        contentToolbar: [ 'tableColumn', 'tableRow', 'mergeTableCells' ],
      },
      heading: {
        options: [
          { model: 'paragraph', title: '正文', class: 'ck-heading_paragraph' },
          { model: 'heading1', view: 'h1', title: '标题 1', class: 'ck-heading_heading1' },
          { model: 'heading2', view: 'h2', title: '标题 2', class: 'ck-heading_heading2' },
          { model: 'heading3', view: 'h3', title: '标题 3', class: 'ck-heading_heading3' },
        ] as const,
      },
      image: {
        insert: {
          type: 'block',
        },
        styles: {
          options: [ 'block', 'inline', 'side' ],
        },
        toolbar: [
          'toggleImageCaption',
          'imageTextAlternative',
          '|',
          'imageStyle:inline',
          'imageStyle:block',
          'imageStyle:side',
          '|',
          'resizeImage',
        ],
        resizeUnit: '%',
        resizeOptions: [
          {
            name: 'resizeImage:original',
            label: '原始',
            value: null,
          },
          {
            name: 'resizeImage:25',
            label: '25%',
            value: '25',
          },
          {
            name: 'resizeImage:50',
            label: '50%',
            value: '50',
          },
          {
            name: 'resizeImage:75',
            label: '75%',
            value: '75',
          },
        ],
      },
      link: {
        addTargetToExternalLinks: true,
        defaultProtocol: 'https://',
      },
      placeholder: '开始输入内容…',
    }),
    [],
  )

  return (
    <div className="ckeditor-shell">
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={content || '<p></p>'}
        disabled={!editable}
        onReady={(editor: CKEditorInstance) => {
          editorRef.current = editor
        }}
        onChange={(_, editor: CKEditorInstance) => {
          scheduleChange(editor.getData())
        }}
        onBlur={() => {
          flushChange()
        }}
      />
    </div>
  )
}
