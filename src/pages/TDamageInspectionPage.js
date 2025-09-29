import React from 'react';
import styled from 'styled-components';
import TDamageInspectionTemplate from '../components/templates/TDamageInspectionTemplate';

const TDamageInspectionPageContainer = styled.div`
  width: 100%;
  height: 100vh;
  
  .layout-wrapper {
    width: 100%;
    height: 100%;
  }
`;

const TDamageInspectionPage = () => {
    return (
        <TDamageInspectionPageContainer>
            <div className="layout-wrapper">
                <TDamageInspectionTemplate />
            </div>
        </TDamageInspectionPageContainer>
    );
};

export default TDamageInspectionPage;
