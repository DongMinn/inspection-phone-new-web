import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styled from 'styled-components';
import { closeModal } from '../../store/slices/commonSlice';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
`;

const ModalContent = styled.div`
  background: white;
  padding: 30px 20px;
  border-radius: 8px;
  max-width: 400px;
  width: 90%;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;

const ModalMessage = styled.div`
  font-size: 16px;
  line-height: 1.5;
  color: #333;
  margin-bottom: 20px;
  
  span.bold {
    font-weight: bold;
    color: #007bff;
  }
`;

const ModalButtons = styled.div`
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 20px;
`;

const ModalButton = styled.button`
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  border: none;
  min-width: 80px;
  transition: all 0.2s ease;

  &.primary {
    background-color: #007bff;
    color: white;
    
    &:hover {
      background-color: #0056b3;
    }
  }

  &.secondary {
    background-color: #6c757d;
    color: white;
    
    &:hover {
      background-color: #545b62;
    }
  }

  &.full-size {
    width: 100%;
    padding: 15px;
    font-size: 16px;
  }
`;

const SystemModal = () => {
    const dispatch = useDispatch();
    const modal = useSelector(state => state.common.modal);

    const handleConfirm = () => {
        if (modal.onConfirm) {
            modal.onConfirm();
        }
        dispatch(closeModal());
    };

    const handleCancel = () => {
        if (modal.onCancel) {
            modal.onCancel();
        }
        dispatch(closeModal());
    };

    if (!modal.isOpen) {
        return null;
    }

    return (
        <ModalOverlay onClick={handleCancel}>
            <ModalContent onClick={(e) => e.stopPropagation()}>
                <ModalMessage
                    dangerouslySetInnerHTML={{ __html: modal.message }}
                />

                <ModalButtons>
                    {modal.fullSizeButton ? (
                        <ModalButton
                            className="primary full-size"
                            onClick={handleConfirm}
                        >
                            확인
                        </ModalButton>
                    ) : (
                        <>
                            {modal.onCancel && (
                                <ModalButton
                                    className="secondary"
                                    onClick={handleCancel}
                                >
                                    취소
                                </ModalButton>
                            )}
                            <ModalButton
                                className="primary"
                                onClick={handleConfirm}
                            >
                                확인
                            </ModalButton>
                        </>
                    )}
                </ModalButtons>
            </ModalContent>
        </ModalOverlay>
    );
};

export default SystemModal;
