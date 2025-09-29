import React from 'react';
import styled from 'styled-components';

const HomePageContainer = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  font-size: 18px;
  color: #333;
`;

const HomePage = () => {
    return (
        <HomePageContainer>
            <div>휴대폰 검수 시스템</div>
        </HomePageContainer>
    );
};

export default HomePage;
