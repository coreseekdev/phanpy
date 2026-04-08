import { useEffect, useState, useRef } from 'preact/hooks';

import { api } from '../utils/api';
import showToast from '../utils/show-toast';
import states from '../utils/states';

interface RelationshipState {
  following: boolean;
  showingReblogs: boolean;
  notifying: boolean;
  followedBy: boolean;
  blocking: boolean;
  blockedBy: boolean;
  muting: boolean;
  mutingNotifications: boolean;
  requested: boolean;
  domainBlocking: boolean;
  endorsed: boolean;
  note: string;
}

interface UseRelationshipOptions {
  accountID: string;
  currentInfo: any;
  username: string;
  onRelationshipChange?: (data: any) => void;
}

export function useRelationship({
  accountID,
  currentInfo,
  username,
  onRelationshipChange = () => {},
}: UseRelationshipOptions) {
  const [uiState, setUiState] = useState('default');
  const [relationship, setRelationship] = useState<RelationshipState | null>(
    null,
  );

  const {
    masto: currentMasto,
  } = api();

  const fetchRelationship = async () => {
    if (!accountID) return;

    setUiState('loading');

    try {
      const relationships = await currentMasto.v1.accounts.relationships.fetch({
        id: [accountID],
      });
      console.log('fetched relationship', relationships);
      setUiState('default');

      if (relationships.length) {
        const relationship = relationships[0];
        setRelationship(relationship);
        onRelationshipChange({ relationship, currentID: accountID });
      }
    } catch (e) {
      console.error(e);
      setUiState('error');
    }
  };

  useEffect(() => {
    if (accountID) {
      fetchRelationship();
    }
  }, [accountID]);

  const follow = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(accountID)
        .follow();
      if (newRelationship) setRelationship(newRelationship);
      setUiState('default');
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const unfollow = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(accountID)
        .unfollow();
      if (newRelationship) setRelationship(newRelationship);
      setUiState('default');
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const mute = async (duration: number = 0) => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .mute({
          duration,
        });
      console.log('muting', newRelationship);
      setRelationship(newRelationship);
      setUiState('default');
      states.reloadGenericAccounts.id = 'mute';
      states.reloadGenericAccounts.counter++;
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const unmute = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .unmute();
      console.log('unmuting', newRelationship);
      setRelationship(newRelationship);
      setUiState('default');
      states.reloadGenericAccounts.id = 'mute';
      states.reloadGenericAccounts.counter++;
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const block = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .block();
      console.log('blocking', newRelationship);
      setRelationship(newRelationship);
      setUiState('default');
      states.reloadGenericAccounts.id = 'block';
      states.reloadGenericAccounts.counter++;
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const unblock = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .unblock();
      console.log('unblocking', newRelationship);
      setRelationship(newRelationship);
      setUiState('default');
      states.reloadGenericAccounts.id = 'block';
      states.reloadGenericAccounts.counter++;
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const setNotify = async (notify: boolean) => {
    setUiState('loading');
    try {
      const rel = await currentMasto.v1.accounts.$select(accountID).follow({
        notify,
      });
      if (rel) setRelationship(rel);
      setUiState('default');
      showToast(
        rel.notifying
          ? `Notifications enabled for @${username}'s posts.`
          : `Notifications disabled for @${username}'s posts.`,
      );
      return rel;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const setReblogs = async (showReblogs: boolean) => {
    setUiState('loading');
    try {
      const rel = await currentMasto.v1.accounts.$select(accountID).follow({
        reblogs: showReblogs,
      });
      if (rel) setRelationship(rel);
      setUiState('default');
      showToast(
        rel.showingReblogs
          ? `Boosts from @${username} enabled.`
          : `Boosts from @${username} disabled.`,
      );
      return rel;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const removeFromFollowers = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .removeFromFollowers();
      console.log('removing from followers', newRelationship);
      setRelationship(newRelationship);
      setUiState('default');
      states.reloadGenericAccounts.id = 'followers';
      states.reloadGenericAccounts.counter++;
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      throw e;
    }
  };

  const endorse = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .pin();
      setRelationship(newRelationship);
      setUiState('default');
      showToast(`@${username} is now featured on your profile.`);
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      showToast(`Unable to feature @${username} on your profile.`);
      throw e;
    }
  };

  const unendorse = async () => {
    setUiState('loading');
    try {
      const newRelationship = await currentMasto.v1.accounts
        .$select(currentInfo?.id || accountID)
        .unpin();
      setRelationship(newRelationship);
      setUiState('default');
      showToast(`@${username} is no longer featured on your profile.`);
      return newRelationship;
    } catch (e) {
      console.error(e);
      setUiState('error');
      showToast(`Unable to unfeature @${username} on your profile.`);
      throw e;
    }
  };

  return {
    relationship,
    uiState,
    follow,
    unfollow,
    mute,
    unmute,
    block,
    unblock,
    setNotify,
    setReblogs,
    removeFromFollowers,
    endorse,
    unendorse,
    fetchRelationship,
  };
}
