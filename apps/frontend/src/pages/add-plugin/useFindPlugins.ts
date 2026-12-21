import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { findNewPlugins } from '../../api/plugins.api.ts';
import { usePlugins } from '../../registry/plugins-context.ts';

const NOTHING_FOUND =
  'No new plugin found. Run the command first. If you did, the server log says what is wrong with its manifest.json.';

export function useFindPlugins() {
  const { addPlugins } = usePlugins();
  const navigate = useNavigate();
  const [isSearching, setIsSearching] = useState(false);
  const [message, setMessage] = useState('');

  async function find(): Promise<void> {
    setIsSearching(true);
    setMessage('');
    try {
      const found = await findNewPlugins();
      if (found.length > 0) {
        addPlugins(found);
        toast.success(`Found ${found.map((plugin) => plugin.name).join(', ')}`);
        await navigate('/plugins', { viewTransition: true });
      } else {
        setMessage(NOTHING_FOUND);
      }
    } catch (reason) {
      setMessage((reason as Error).message);
    }
    setIsSearching(false);
  }

  return { find, isSearching, message };
}
