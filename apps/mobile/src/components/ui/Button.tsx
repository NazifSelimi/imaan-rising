/**
 * =============================================================================
 * IMAAN RISING - Button Component
 * =============================================================================
 * 
 * Reusable button with multiple variants and sizes.
 * Uses the theme context for consistent styling.
 * 
 * =============================================================================
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  StyleProp, ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../../contexts/theme.context';
import { Icon } from './Icon';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const renderButtonIcon = (icon: React.ReactNode, textColor: string) => {
  if (typeof icon !== 'string') {
    return icon;
  }

  if (/^[a-z0-9-]+$/i.test(icon)) {
    return <Icon name={icon} size="sm" color={textColor} />;
  }

  return <Text style={[styles.text, { color: textColor }]}>{icon}</Text>;
};

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export function Button({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
}: ButtonProps) {
  const { colors, isDark } = useTheme();
  // The brand green is too dark for text on a dark background.
  const quiet = isDark ? '#8FC3AB' : colors.primary;

  // Get variant-specific styles
  const getVariantStyles = (): { container: ViewStyle; text: TextStyle } => {
    switch (variant) {
      case 'primary':
        return {
          container: {
            backgroundColor: colors.primary,
            borderWidth: 0,
          },
          text: {
            color: '#FFFFFF',
          },
        };
      case 'secondary':
        return {
          container: {
            backgroundColor: colors.backgroundSecondary,
            borderWidth: 0,
          },
          text: {
            color: colors.text,
          },
        };
      case 'outline':
        return {
          container: {
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderColor: colors.primary,
          },
          text: {
            color: quiet,
          },
        };
      case 'ghost':
        return {
          container: {
            backgroundColor: 'transparent',
            borderWidth: 0,
          },
          text: {
            color: quiet,
          },
        };
      case 'gold':
        return {
          container: {
            backgroundColor: colors.gold,
            borderWidth: 0,
          },
          text: {
            color: isDark ? '#1A1A1A' : '#FFFFFF',
          },
        };
      default:
        return {
          container: {},
          text: {},
        };
    }
  };

  // Get size-specific styles
  const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
    switch (size) {
      case 'sm':
        return {
          container: {
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 8,
          },
          text: {
            fontSize: 14,
          },
        };
      case 'md':
        return {
          container: {
            paddingVertical: 12,
            paddingHorizontal: 24,
            borderRadius: 12,
          },
          text: {
            fontSize: 16,
          },
        };
      case 'lg':
        return {
          container: {
            paddingVertical: 16,
            paddingHorizontal: 32,
            borderRadius: 14,
          },
          text: {
            fontSize: 18,
          },
        };
      default:
        return {
          container: {},
          text: {},
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      style={[
        styles.container,
        variantStyles.container,
        sizeStyles.container,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variantStyles.text.color}
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <>{renderButtonIcon(icon, String(variantStyles.text.color || colors.text))}</>
          )}
          <Text
            style={[
              styles.text,
              variantStyles.text,
              sizeStyles.text,
              icon && iconPosition === 'left' ? styles.textWithLeftIcon : undefined,
              icon && iconPosition === 'right' ? styles.textWithRightIcon : undefined,
              textStyle,
            ]}
          >
            {children}
          </Text>
          {icon && iconPosition === 'right' && (
            <>{renderButtonIcon(icon, String(variantStyles.text.color || colors.text))}</>
          )}
        </>
      )}
    </TouchableOpacity>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  textWithLeftIcon: {
    marginLeft: 8,
  },
  textWithRightIcon: {
    marginRight: 8,
  },
});
