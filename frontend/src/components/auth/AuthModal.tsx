import React from 'react';
import { Modal } from '../ui/Modal';
import { AuthForm } from './AuthForm';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="GrihaFinance Account"
      description="Sign in or create a household workspace"
      maxWidth="md"
    >
      <AuthForm onAuthComplete={onClose} />
    </Modal>
  );
};
