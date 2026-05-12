import React, { useRef, useState } from 'react';
import { View, FlatList, StatusBar, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { OnboardingScreen1 } from '../OnboardingScreen1';
import { OnboardingScreen2 } from '../OnboardingScreen2';
import { OnboardingScreen3 } from '../OnboardingScreen3';
import { SCREEN_WIDTH } from '../../utils/responsive';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { setAppLaunched } from '../../utils/storage';

type OnboardingPagerNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

export const OnboardingPager = () => {
    const navigation = useNavigation<OnboardingPagerNavigationProp>();
    const flatListRef = useRef<FlatList>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const slides = [
        { id: '1', Component: OnboardingScreen1 },
        { id: '2', Component: OnboardingScreen2 },
        { id: '3', Component: OnboardingScreen3 },
    ];

    const handleSkip = async () => {
        await setAppLaunched();
        navigation.replace('CreateAccount');
    };

    const handleNext = async (index: number) => {
        if (index < slides.length - 1) {
            flatListRef.current?.scrollToIndex({
                index: index + 1,
                animated: true,
            });
        } else {
            await setAppLaunched();
            navigation.replace('CreateAccount');
        }
    };

    const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const contentOffset = event.nativeEvent.contentOffset.x;
        const index = Math.round(contentOffset / SCREEN_WIDTH);
        setActiveIndex(index);
    };

    const renderItem = ({ item, index }: { item: any; index: number }) => {
        const SlideComponent = item.Component;
        return (
            <SlideComponent
                onNext={() => handleNext(index)}
                onSkip={handleSkip}
            />
        );
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#FFF9FA' }}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF9FA" translucent={false} />
            <FlatList
                ref={flatListRef}
                data={slides}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onMomentumScrollEnd}
                keyExtractor={(item) => item.id}
                bounces={false}
            />
        </View>
    );
};
