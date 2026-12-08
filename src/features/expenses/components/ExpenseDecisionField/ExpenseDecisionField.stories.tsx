import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Inline } from '@/ui'
import { ExpenseDecisionField, type ExpenseDecision } from './ExpenseDecisionField'

const meta = {
  title: 'Métier/Notes de frais/ExpenseDecisionField',
  component: ExpenseDecisionField,
  args: { subject: 'Train Paris – Lille', value: undefined, onChange: fn() },
  // Composant contrôlé : la story garde la décision, comme la page
  render: function Render(args) {
    const [value, setValue] = useState<ExpenseDecision | undefined>(args.value)
    return (
      <Inline>
        <ExpenseDecisionField
          {...args}
          value={value}
          onChange={(decision) => {
            setValue(decision)
            args.onChange(decision)
          }}
        />
      </Inline>
    )
  },
} satisfies Meta<typeof ExpenseDecisionField>

export default meta
type Story = StoryObj<typeof meta>

/** Le groupe de boutons est nommé d'après la dépense, pour les lecteurs d'écran. */
export const Undecided: Story = {
  name: 'Sans décision',
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Décision pour « Train Paris – Lille »' })
    await expect(within(group).getByRole('radio', { name: 'Accepter' })).not.toBeChecked()
  },
}

/** Refuser fait apparaître le motif, obligatoire côté API. */
export const Refuse: Story = {
  name: 'Refus motivé',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('radio', { name: 'Refuser' }))
    await userEvent.type(canvas.getByRole('textbox', { name: 'Motif du refus' }), 'Hors politique')
    await expect(args.onChange).toHaveBeenLastCalledWith({ accepted: false, reason: 'Hors politique' })
  },
}

/** Accepter après avoir refusé efface le motif. */
export const AcceptAfterRefusal: Story = {
  name: 'Accepter après un refus',
  args: { value: { accepted: false, reason: 'Hors politique' } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('radio', { name: 'Accepter' }))
    await expect(args.onChange).toHaveBeenLastCalledWith({ accepted: true, reason: '' })
    await expect(canvas.queryByRole('textbox', { name: 'Motif du refus' })).toBeNull()
  },
}
