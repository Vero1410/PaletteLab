import { useCallback, useEffect, useReducer } from 'react';
import { INITIAL_PALETTE } from '../constants/theme';
import { describeColorTone, generateHarmoniousPalette, normalizeHex } from '../utils/color';

const MAX_HISTORY = 12;

const initialState = {
  palette: INITIAL_PALETTE,
  harmonyMode: 'editorial',
  history: [],
};

function paletteReducer(state, action) {
  switch (action.type) {
    case 'SET_HARMONY':
      return { ...state, harmonyMode: action.mode };

    case 'GENERATE': {
      const allLocked = state.palette.every((item) => item.locked);
      if (allLocked) return state;

      const modeToUse = action.mode ?? state.harmonyMode;
      const nextPalette = generateHarmoniousPalette(state.palette, modeToUse);
      return {
        ...state,
        palette: nextPalette,
        history: [state.palette, ...state.history].slice(0, MAX_HISTORY),
      };
    }

    case 'TOGGLE_LOCK':
      return {
        ...state,
        palette: state.palette.map((swatch) =>
          swatch.id === action.id ? { ...swatch, locked: !swatch.locked } : swatch
        ),
      };

    case 'UNLOCK_ALL':
      return {
        ...state,
        palette: state.palette.map((swatch) => ({ ...swatch, locked: false })),
      };

    case 'UNDO': {
      if (state.history.length === 0) return state;
      const [previousPalette, ...restHistory] = state.history;
      // Preserve current lock selections while restoring previous colors
      const restoredPalette = previousPalette.map((prevSwatch, index) => ({
        ...prevSwatch,
        locked: state.palette[index]?.locked ?? prevSwatch.locked,
      }));
      return {
        ...state,
        palette: restoredPalette,
        history: restHistory,
      };
    }

    case 'RESET_SIGNATURE': {
      const isAlreadyInitial = state.palette.every(
        (swatch, idx) =>
          swatch.hex === INITIAL_PALETTE[idx].hex && !swatch.locked
      );
      if (isAlreadyInitial) return state;

      return {
        ...state,
        palette: INITIAL_PALETTE,
        history: [state.palette, ...state.history].slice(0, MAX_HISTORY),
      };
    }

    case 'LOAD_PALETTE': {
      if (!Array.isArray(action.palette) || action.palette.length === 0) {
        return state;
      }

      const nextPalette = state.palette.map((existing, idx) => {
        const incoming = action.palette[idx];
        if (!incoming) return existing;
        const hex = normalizeHex(incoming.hex);
        return {
          id: existing.id,
          hex,
          locked: false,
          name: incoming.name || describeColorTone(hex),
        };
      });

      return {
        ...state,
        palette: nextPalette,
        history: [state.palette, ...state.history].slice(0, MAX_HISTORY),
      };
    }

    default:
      return state;
  }
}

export function usePaletteGenerator({ spaceShortcutEnabled = true } = {}) {
  const [state, dispatch] = useReducer(paletteReducer, initialState);

  const setHarmonyMode = useCallback((mode) => {
    dispatch({ type: 'SET_HARMONY', mode });
  }, []);

  const generatePalette = useCallback((overrideMode) => {
    dispatch({
      type: 'GENERATE',
      mode: typeof overrideMode === 'string' ? overrideMode : undefined,
    });
  }, []);

  const toggleLock = useCallback((id) => {
    dispatch({ type: 'TOGGLE_LOCK', id });
  }, []);

  const unlockAll = useCallback(() => {
    dispatch({ type: 'UNLOCK_ALL' });
  }, []);

  const undoPalette = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const resetToSignature = useCallback(() => {
    dispatch({ type: 'RESET_SIGNATURE' });
  }, []);

  const loadPalette = useCallback((palette) => {
    dispatch({ type: 'LOAD_PALETTE', palette });
  }, []);

  useEffect(() => {
    if (!spaceShortcutEnabled) return undefined;

    const handleKeyDown = (event) => {
      if (event.code !== 'Space' || event.repeat) return;
      const tag = event.target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        event.target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      generatePalette();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generatePalette, spaceShortcutEnabled]);

  const lockedCount = state.palette.filter((swatch) => swatch.locked).length;
  const allLocked = lockedCount === state.palette.length;

  return {
    palette: state.palette,
    harmonyMode: state.harmonyMode,
    setHarmonyMode,
    generatePalette,
    toggleLock,
    unlockAll,
    undoPalette,
    resetToSignature,
    loadPalette,
    canUndo: state.history.length > 0,
    lockedCount,
    allLocked,
  };
}
