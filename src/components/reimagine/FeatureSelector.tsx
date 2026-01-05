'use client';

import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { STREET_FEATURES } from '@/constants/features';
import { FeatureButton } from './FeatureButton';

export function FeatureSelector() {
  const { state, dispatch } = useReimaginationContext();

  const handleFeatureSelect = (featureId: string) => {
    const feature = STREET_FEATURES.find((f) => f.id === featureId);
    if (feature) {
      // Toggle selection if clicking the same feature
      if (state.selectedFeature?.id === featureId) {
        dispatch({ type: 'SELECT_FEATURE', payload: null });
      } else {
        dispatch({ type: 'SELECT_FEATURE', payload: feature });
      }
    }
  };

  return (
    <div className="w-full">
      <h3 className="text-sm font-medium text-gray-700 mb-3">
        Select a feature to add:
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STREET_FEATURES.map((feature) => (
          <FeatureButton
            key={feature.id}
            feature={feature}
            isSelected={state.selectedFeature?.id === feature.id}
            onClick={() => handleFeatureSelect(feature.id)}
          />
        ))}
      </div>

      {state.selectedFeature ? (
        <p className="text-sm text-green-600 mt-3 text-center">
          Paint on the image where you want to add{' '}
          <span className="font-medium">{state.selectedFeature.name}</span>
        </p>
      ) : (
        <p className="text-sm text-gray-500 mt-3 text-center">
          Select a feature type to start painting
        </p>
      )}
    </div>
  );
}
