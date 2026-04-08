import { useState, useRef, RefObject } from 'preact/hooks';

import { api } from '../utils/api';
import EditedAtModal from '../components/edited-at-modal';
import Modal from '../components/modal';
import PostEmbedModal from '../components/post-embed-modal';
import QuoteChainModal from '../components/quote-chain-modal';
import QuoteSettingsSheet from '../components/quote-settings-sheet';
import QuotesModal from '../components/quotes-modal';

interface UseStatusModalsOptions {
  status: any;
  instance: string;
  statusRef: RefObject<HTMLElement>;
  postQuoteApprovalPolicy: string;
}

interface ModalState {
  showEdited: boolean | string;
  showEmbed: boolean;
  showQuoteSettings: boolean;
  showQuotes: boolean;
  showQuoteChain: boolean;
}

interface ModalHandlers {
  setShowEdited: (show: boolean | string) => void;
  setShowEmbed: (show: boolean) => void;
  setShowQuoteSettings: (show: boolean) => void;
  setShowQuotes: (show: boolean) => void;
  setShowQuoteChain: (show: boolean) => void;
}

export function useStatusModals({
  status,
  instance,
  statusRef,
  postQuoteApprovalPolicy,
}: UseStatusModalsOptions): [ModalState, ModalHandlers] {
  const [showEdited, setShowEdited] = useState<boolean | string>(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const [showQuoteSettings, setShowQuoteSettings] = useState(false);
  const [showQuotes, setShowQuotes] = useState(false);
  const [showQuoteChain, setShowQuoteChain] = useState(false);

  const modalState: ModalState = {
    showEdited,
    showEmbed,
    showQuoteSettings,
    showQuotes,
    showQuoteChain,
  };

  const modalHandlers: ModalHandlers = {
    setShowEdited,
    setShowEmbed,
    setShowQuoteSettings,
    setShowQuotes,
    setShowQuoteChain,
  };

  return [modalState, modalHandlers];
}

interface ModalComponentsProps {
  modalState: ModalState;
  modalHandlers: ModalHandlers;
  status: any;
  instance: string;
  statusRef: RefObject<HTMLElement>;
  postQuoteApprovalPolicy: string;
}

export function StatusModals({
  modalState,
  modalHandlers,
  status,
  instance,
  statusRef,
  postQuoteApprovalPolicy,
}: ModalComponentsProps) {
  const { masto } = api({ instance });
  const { id } = status;

  return (
    <>
      {!!modalState.showEdited && (
        <Modal
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              modalHandlers.setShowEdited(false);
            }
          }}
        >
          <EditedAtModal
            statusID={modalState.showEdited as string}
            instance={instance}
            fetchStatusHistory={() => {
              return masto.v1.statuses.$select(modalState.showEdited).history.list();
            }}
            onClose={() => {
              modalHandlers.setShowEdited(false);
              statusRef.current?.focus();
            }}
          />
        </Modal>
      )}
      {!!modalState.showEmbed && (
        <Modal
          onClose={() => {
            modalHandlers.setShowEmbed(false);
          }}
        >
          <PostEmbedModal
            post={status}
            instance={instance}
            onClose={() => {
              modalHandlers.setShowEmbed(false);
            }}
          />
        </Modal>
      )}
      {!!modalState.showQuoteSettings && (
        <Modal
          onClose={() => {
            modalHandlers.setShowQuoteSettings(false);
            // Note: This has side effect of reloading status page
            // states.reloadStatusPage++;
          }}
        >
          <QuoteSettingsSheet
            onClose={() => {
              modalHandlers.setShowQuoteSettings(false);
              // Note: This has side effect of reloading status page
              // states.reloadStatusPage++;
            }}
            post={status}
            currentPolicy={postQuoteApprovalPolicy}
          />
        </Modal>
      )}
      {!!modalState.showQuotes && (
        <Modal
          onClose={() => {
            modalHandlers.setShowQuotes(false);
          }}
        >
          <QuotesModal
            statusId={id}
            instance={instance}
            onClose={() => {
              modalHandlers.setShowQuotes(false);
            }}
          />
        </Modal>
      )}
      {!!modalState.showQuoteChain && (
        <Modal
          onClose={() => {
            modalHandlers.setShowQuoteChain(false);
          }}
        >
          <QuoteChainModal
            statusId={id}
            instance={instance}
            onClose={() => {
              modalHandlers.setShowQuoteChain(false);
            }}
          />
        </Modal>
      )}
    </>
  );
}
