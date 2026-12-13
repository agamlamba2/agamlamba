import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';

/* Sits inside the case study Page, which already starts 80px under the
   header: another 80px puts the card 160px below it. */
const HEADER_GAP = 160;
const PAGE_TOP = 80;

export const GateWrap = styled.div`
  background: ${colors.bg};
  display: flex;
  justify-content: center;
  padding: ${HEADER_GAP - PAGE_TOP}px 0 ${HEADER_GAP}px;
`;

export const GateCard = styled.div`
  width: 100%;
  max-width: 720px;
  text-align: center;

  p,
  form {
    max-width: 520px;
    margin-left: auto;
    margin-right: auto;
  }
`;

export const GateTitle = styled.h1`
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  letter-spacing: -1.5px;
  line-height: 1.15;
  color: ${colors.white};
  margin-bottom: 16px;

  /* one line on desktop */
  @media (min-width: 810px) {
    white-space: nowrap;
  }
`;

export const GateText = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: ${colors.gray};
  margin-bottom: 32px;
`;

export const GateForm = styled.form`
  display: flex;
  flex-direction: column;
`;

export const GateField = styled.div`
  position: relative;
`;

/* Show / hide password toggle, inside the input on the right. */
export const GateToggle = styled.button`
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: ${colors.gray};
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: ${colors.white};
  }
  &:focus-visible {
    outline: 2px solid ${colors.white};
    outline-offset: 0;
  }
  svg {
    width: 20px;
    height: 20px;
  }
`;

export const GateInput = styled.input`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1rem;
  color: ${colors.white};
  background: ${colors.bgCard};
  border: 1px solid ${({ $error }) => ($error ? colors.primary : '#4f4f4f')};
  border-radius: 8px;
  width: 100%;
  box-sizing: border-box;
  padding: 14px 52px 14px 16px;
  outline: none;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: ${colors.grayDark};
  }

  &:focus {
    border-color: ${({ $error }) => ($error ? colors.primary : colors.white)};
  }
`;

export const GateButton = styled.button`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: ${colors.white};
  background: ${colors.primary};
  border: none;
  border-radius: 8px;
  padding: 14px 16px;
  margin-top: 32px;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.9;
  }
`;

export const GateError = styled.p`
  font-size: 0.85rem;
  color: ${colors.primary};
  min-height: 1.1em;
  margin-top: 12px;
`;
