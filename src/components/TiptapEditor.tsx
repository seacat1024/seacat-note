import { useEffect, useMemo, useState } from 'react'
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
  onChange: (html: string) => void
}

export default function TiptapEditor({ content, editable = true, onChange }: Props) {
  const [data, setData] = useState(content || '<p></p>')

  useEffect(() => {
    setData(content || '<p></p>')
  }, [content])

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
      initialData: content || '<p></p>',
    }),
    [content],
  )

  return (
    <div className="ckeditor-shell">
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={data}
        disabled={!editable}
        onChange={(_, editor: CKEditorInstance) => {
          const html = editor.getData()
          setData(html)
          onChange(html)
        }}
      />
    </div>
  )
}
