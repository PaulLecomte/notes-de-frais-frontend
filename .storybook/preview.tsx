import type { Preview } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import '../src/ui/styles/global.scss'

const preview: Preview = {
  // Les composants de navigation ont besoin d'un routeur ; une story fixe l'URL courante
  // avec le paramètre `route` (ex. parameters: { route: '/review' }).
  decorators: [
    (Story, { parameters }) => (
      <MemoryRouter initialEntries={[(parameters.route as string | undefined) ?? '/']}>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    // Toute violation d'accessibilité fait échouer la story lors des tests
    a11y: { test: 'error' },
    options: {
      storySort: { order: ['Introduction', 'Fondations', 'Composants', 'Métier'] },
    },
  },
  tags: ['autodocs'],
}

export default preview
