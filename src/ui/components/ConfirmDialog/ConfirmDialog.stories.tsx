import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button'
import { ConfirmDialog } from './ConfirmDialog'

const meta = {
  title: 'Composants/Retours/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: 'Supprimer Alice Martin ?',
    children: <p>Le compte et toutes ses notes de frais seront supprimés définitivement.</p>,
    confirmLabel: 'Supprimer',
    onConfirm: fn(),
    onClose: fn(),
  },
  parameters: {
    docs: { story: { inline: false, iframeHeight: 260 } },
  },
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Ouverte par l'appelant ; confirmer ou annuler le prévient, c'est lui qui ferme la fenêtre. */
export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button variant="danger" onClick={() => setOpen(true)}>
          Supprimer le compte
        </Button>
        <ConfirmDialog
          {...args}
          open={open}
          onConfirm={() => {
            args.onConfirm()
            setOpen(false)
          }}
          onClose={() => {
            args.onClose()
            setOpen(false)
          }}
        />
      </>
    )
  },
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Supprimer le compte' })

    await step('Annuler ferme sans confirmer', async () => {
      await userEvent.click(trigger)
      const dialog = await canvas.findByRole('dialog', { name: 'Supprimer Alice Martin ?' })
      await userEvent.click(within(dialog).getByRole('button', { name: 'Annuler' }))
      await waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())
      await expect(args.onClose).toHaveBeenCalledTimes(1)
      await expect(args.onConfirm).not.toHaveBeenCalled()
    })

    await step('le bouton d’action confirme', async () => {
      await userEvent.click(trigger)
      const dialog = await canvas.findByRole('dialog', { name: 'Supprimer Alice Martin ?' })
      await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }))
      await expect(args.onConfirm).toHaveBeenCalledTimes(1)
    })
  },
}

/** Action en cours : confirmation occupée, annulation suspendue. */
export const Busy: Story = {
  name: 'En cours',
  args: { busy: true },
  play: async ({ canvasElement }) => {
    const dialog = within(canvasElement.ownerDocument.body).getByRole('dialog')
    await expect(within(dialog).getByRole('button', { name: 'Supprimer' })).toHaveAttribute('aria-busy', 'true')
    await expect(within(dialog).getByRole('button', { name: 'Annuler' })).toBeDisabled()
  },
}

/** L'action a échoué : la fenêtre reste ouverte et explique pourquoi. */
export const Failed: Story = {
  name: 'Échec',
  args: { error: "L'application doit conserver au moins un administrateur actif" },
}

/** Action non destructive. */
export const Primary: Story = {
  name: 'Action principale',
  args: {
    tone: 'primary',
    title: 'Soumettre la note de décembre ?',
    children: <p>Elle ne sera plus modifiable.</p>,
    confirmLabel: 'Soumettre',
  },
}
