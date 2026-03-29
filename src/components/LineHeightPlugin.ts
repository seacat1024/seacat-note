// @ts-nocheck
import {
  Plugin,
  Command,
  createDropdown,
  addToolbarToDropdown,
  ButtonView
} from 'ckeditor5'

const VALUES = ['1', '1.15', '1.5', '2', '2.5', '3']

class LineHeightCommand extends Command {
  refresh() {
    const model = this.editor.model
    const selection = model.document.selection
    const firstBlock = Array.from(selection.getSelectedBlocks())[0]
    this.isEnabled = !!firstBlock
    this.value = firstBlock ? firstBlock.getAttribute('lineHeight') || null : null
  }

  execute(options = {}) {
    const editor = this.editor
    const model = editor.model
    const value = options.value || null

    model.change(writer => {
      const blocks = Array.from(model.document.selection.getSelectedBlocks())
      for (const block of blocks) {
        if (!model.schema.checkAttribute(block, 'lineHeight')) continue
        if (value) {
          writer.setAttribute('lineHeight', value, block)
        } else {
          writer.removeAttribute('lineHeight', block)
        }
      }
    })
  }
}

function registerUpcast(editor, name) {
  editor.conversion.for('upcast').elementToAttribute({
    view: {
      name,
      styles: {
        'line-height': /.+/,
      },
    },
    model: {
      key: 'lineHeight',
      value: viewElement => viewElement.getStyle('line-height'),
    },
  })
}

export default class LineHeightPlugin extends Plugin {
  static get pluginName() {
    return 'LineHeightPlugin'
  }

  init() {
    const editor = this.editor

    editor.model.schema.extend('$block', {
      allowAttributes: ['lineHeight'],
    })

    editor.conversion.for('downcast').attributeToAttribute({
      model: 'lineHeight',
      view: value => {
        if (!value) return null
        return {
          key: 'style',
          value: {
            'line-height': String(value),
          },
        }
      },
    })

    registerUpcast(editor, 'p')
    registerUpcast(editor, 'h1')
    registerUpcast(editor, 'h2')
    registerUpcast(editor, 'h3')
    registerUpcast(editor, 'li')
    registerUpcast(editor, 'blockquote')

    editor.commands.add('lineHeight', new LineHeightCommand(editor))

    editor.ui.componentFactory.add('lineHeight', locale => {
      const dropdown = createDropdown(locale)
      const command = editor.commands.get('lineHeight')

      dropdown.buttonView.set({
        label: '↕',
        tooltip: '行距',
        withText: true,
      })

      const buttons = VALUES.map(value => {
        const button = new ButtonView(locale)
        button.set({
          label: value,
          withText: true,
          class: 'ck-line-height-option',
        })
        button.bind('isOn').to(command, 'value', current => current === value)
        button.on('execute', () => {
          editor.execute('lineHeight', { value })
          editor.editing.view.focus()
        })
        return button
      })

      addToolbarToDropdown(dropdown, buttons, {
        isVertical: true,
        isCompact: true,
        class: 'ck-line-height-dropdown__toolbar',
      })

      dropdown.buttonView.bind('label').to(command, 'value', value => value || '↕')

      return dropdown
    })
  }
}
