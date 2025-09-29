import React from 'react';
import { useSelector } from 'react-redux';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const LoadingOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9998;
`;

const LoadingSpinner = styled.div`
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`;

const LoadingText = styled.div`
  margin-top: 20px;
  font-size: 16px;
  color: #666;
  font-weight: 500;
`;

const Loading = () => {
    const systemLoading = useSelector(state => state.common.systemLoading);
    const inspectionLoading = useSelector(state => state.inspection.loading);

    const isLoading = systemLoading || inspectionLoading;

    if (!isLoading) {
        return null;
    }

    return (
        <LoadingOverlay>
            <LoadingSpinner />
            <LoadingText>처리 중...</LoadingText>
        </LoadingOverlay>
    );
};

export default Loading;
