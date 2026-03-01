import React, { ReactNode } from "react";
import { GestureResponderEvent, Pressable, PressableProps, StyleProp, View, ViewStyle } from "react-native";
import { effectsEngine } from "../audio/effects/effectsEngine";

interface MotionPressableProps extends Omit<PressableProps, "style"> {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
}

export const MotionPressable = ({
  children,
  style,
  contentStyle,
  scaleTo,
  onPressIn,
  onPressOut,
  ...props
}: MotionPressableProps) => {
  void scaleTo;

  const handlePressIn = (event: GestureResponderEvent) => {
    effectsEngine.playClick();
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    onPressOut?.(event);
  };

  return (
    <Pressable
      {...props}
      style={({ pressed }) => [style, pressed ? styles.pressed : null]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {contentStyle ? <View style={contentStyle}>{children}</View> : children}
    </Pressable>
  );
};

const styles = {
  pressed: {
    opacity: 0.9,
  } satisfies ViewStyle,
};
