import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button, ButtonLink } from '../Button'
import { Modal } from './Modal'

const meta = {
  title: 'Composants/Retours/Modal',
  component: Modal,
  args: {
    open: false,
    title: 'billet.svg',
    onClose: fn(),
    children: <p>Aperçu du justificatif.</p>,
  },
  parameters: {
    docs: { story: { inline: false, iframeHeight: 320 } },
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

/** Composant contrôlé : l'appelant ouvre la fenêtre et la referme dans onClose. */
export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Voir le justificatif</Button>
        <Modal
          {...args}
          open={open}
          onClose={() => {
            setOpen(false)
            args.onClose()
          }}
        />
      </>
    )
  },
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Voir le justificatif' })

    await step('le bouton Fermer ferme la fenêtre', async () => {
      await userEvent.click(trigger)
      const dialog = await canvas.findByRole('dialog', { name: 'billet.svg' })
      await expect(within(dialog).getByRole('button', { name: 'Fermer' })).toHaveFocus()
      await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }))
      await waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())
      await expect(args.onClose).toHaveBeenCalledTimes(1)
    })

    // La touche Échap est un comportement natif de <dialog> que les événements simulés de userEvent
    // ne déclenchent pas : elle est vérifiée avec de vraies frappes par le test E2E Playwright.
    await step('un clic sur le fond ferme la fenêtre et rend le focus au déclencheur', async () => {
      await userEvent.click(trigger)
      const dialog = await canvas.findByRole('dialog', { name: 'billet.svg' })
      await userEvent.click(dialog) // le <dialog> lui-même, hors de son contenu : le fond
      await waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())
      await expect(args.onClose).toHaveBeenCalledTimes(2)
      await expect(trigger).toHaveFocus()
    })
  },
}

export const WithLink: Story = {
  name: 'Avec lien vers le fichier',
  args: {
    open: true,
    title: 'facture-hotel.pdf',
    children: (
      <ButtonLink href="https://example.com/facture-hotel.pdf" target="_blank">
        Ouvrir le PDF
      </ButtonLink>
    ),
  },
}
