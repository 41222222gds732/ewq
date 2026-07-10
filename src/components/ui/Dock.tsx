import * as React from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

export type DockItem = {
  icon: React.ComponentType<{ size?: number; color?: string }>; 
  label: string;
  onPress?: () => void;
};

interface DockProps {
  items: DockItem[];
  style?: StyleProp<ViewStyle>;
}

export default function Dock({ items, style }: DockProps) {
  const [active, setActive] = React.useState<string | null>(null);
  const scalesRef = React.useRef<Animated.Value[]>(
    items.map(() => new Animated.Value(1)),
  );

  React.useEffect(() => {
    if (scalesRef.current.length !== items.length) {
      scalesRef.current = items.map(() => new Animated.Value(1));
    }
  }, [items]);

  const animateScale = (index: number, toValue: number) => {
    Animated.spring(scalesRef.current[index], {
      toValue,
      useNativeDriver: true,
      speed: 20,
      bounciness: 12,
    }).start();
  };

  const handlePress = (item: DockItem) => {
    setActive(item.label);
    item.onPress?.();
  };

  return (
    <View style={[styles.root, style]}>
      <View style={styles.dock}>
        {items.map((item, index) => {
          const Icon = item.icon;
          const isActive = active === item.label;
          const animatedStyle = {
            transform: [{ scale: scalesRef.current[index] }],
          };

          return (
            <Pressable
              key={item.label}
              onPressIn={() => animateScale(index, 1.08)}
              onPressOut={() => animateScale(index, 1)}
              onPress={() => handlePress(item)}
              style={({ pressed }) => [
                styles.item,
                pressed && styles.itemPressed,
              ]}
            >
              <Animated.View
                style={[
                  styles.iconWrap,
                  animatedStyle,
                  isActive && styles.activeIconWrap,
                ]}
              >
                <Icon size={24} color={isActive ? '#ff8b3d' : '#ffffff'} />
              </Animated.View>
              <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
                {item.label}
              </Text>
              {isActive ? <View style={styles.activeDot} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: 'transparent',
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 760,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 44,
    backgroundColor: 'rgba(10, 10, 18, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    ...Platform.select({
      android: {
        elevation: 16,
      },
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.28,
        shadowOffset: { width: 0, height: 16 },
        shadowRadius: 26,
      },
    }),
  },
  item: {
    flex: 1,
    minWidth: 60,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  itemPressed: {
    opacity: 0.84,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  activeIconWrap: {
    backgroundColor: 'rgba(255, 139, 61, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 139, 61, 0.4)',
    ...Platform.select({
      android: {
        elevation: 8,
      },
      ios: {
        shadowColor: '#ff8b3d',
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 10 },
        shadowRadius: 16,
      },
    }),
  },
  label: {
    marginTop: 8,
    color: '#d6d3d1',
    fontSize: 13,
    textAlign: 'center',
  },
  labelActive: {
    color: '#ffbb80',
    fontWeight: '700',
  },
  activeDot: {
    marginTop: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff8b3d',
    shadowColor: '#ff8b3d',
    shadowOpacity: 0.45,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    ...Platform.select({
      android: {
        elevation: 6,
      },
    }),
  },
});
