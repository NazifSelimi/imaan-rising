/**
 * =============================================================================
 * IMAAN RISING - Input Components
 * =============================================================================
 * 
 * Text input and search components with consistent styling.
 * 
 * =============================================================================
 */

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { useTheme } from '../../contexts/theme.context';
import { Icon } from './Icon';
import { Typography } from './Typography';

// -----------------------------------------------------------------------------
// Standard Input
// -----------------------------------------------------------------------------

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  ...props
}: InputProps) {
  const { colors, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={containerStyle}>
      {label && (
        <Typography variant="label" color="secondary" style={styles.label}>
          {label}
        </Typography>
      )}
      
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.backgroundSecondary,
            borderColor: error
              ? colors.error
              : isFocused
              ? colors.primary
              : colors.border,
          },
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        
        <TextInput
          {...props}
          style={[
            styles.input,
            {
              color: colors.text,
            },
            leftIcon && styles.inputWithLeftIcon,
            rightIcon && styles.inputWithRightIcon,
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
        />
        
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      
      {error && (
        <Typography variant="caption" color="error" style={styles.error}>
          {error}
        </Typography>
      )}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Search Input
// -----------------------------------------------------------------------------

interface SearchInputProps extends Omit<TextInputProps, 'style'> {
  onClear?: () => void;
  containerStyle?: ViewStyle;
}

export function SearchInput({
  value,
  onClear,
  containerStyle,
  ...props
}: SearchInputProps) {
  const { colors } = useTheme();
  const showClear = value && value.length > 0;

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
        {...props}
        value={value}
        style={[
          styles.searchInput,
          { color: colors.text },
        ]}
        placeholderTextColor={colors.textMuted}
      />
      
      {showClear && onClear && (
        <TouchableOpacity onPress={onClear} style={styles.clearButton}>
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
