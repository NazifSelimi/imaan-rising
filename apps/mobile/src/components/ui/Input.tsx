/**
 * =============================================================================
 * IMAAN RISING - Input Components
 * =============================================================================
 * 
 * Text input and search components with consistent styling.
 * 
 * =============================================================================
 */

import React from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StyleProp, ViewStyle,
  TextInputProps,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/theme.context';
import { Icon } from './Icon';

// -----------------------------------------------------------------------------
// Search Input
// -----------------------------------------------------------------------------

interface SearchInputProps extends Omit<TextInputProps, 'style'> {
  onClear?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

export function SearchInput({
  value,
  onClear,
  containerStyle,
  ...props
}: SearchInputProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const showClear = Boolean(value);

  return (
    <View
      style={[
        styles.searchContainer,
        { backgroundColor: colors.backgroundSecondary },
        containerStyle,
      ]}
    >
      <Icon name="search" size="sm" color={colors.textMuted} />
      
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        {...props}
        value={value}
        style={[
          styles.searchInput,
          { color: colors.text },
        ]}
        placeholderTextColor={colors.textMuted}
      />
      
      {showClear && onClear && (
        <TouchableOpacity onPress={onClear} accessibilityRole="button" accessibilityLabel={t('common.close')} style={styles.clearButton}>
          <Icon name="x" size="sm" color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  inputWithLeftIcon: {
    marginLeft: 8,
  },
  inputWithRightIcon: {
    marginRight: 8,
  },
  leftIcon: {
    marginRight: 4,
  },
  rightIcon: {
    marginLeft: 4,
  },
  error: {
    marginTop: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    paddingVertical: 8,
  },
  clearButton: {
    padding: 4,
  },
});
