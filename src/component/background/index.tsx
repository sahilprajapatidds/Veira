import { Image, View } from "react-native";
import { horizontalScale, verticalScale } from "../../utils/responsive";

export const Background = () => {
    return (
        <View style={{ flex: 1 }}>
            <Image
                source={require('../../assets/images/bgTop.png')}
                style={{
                    position: 'absolute',
                    top: 0,
                    alignSelf: 'center',
                    width: horizontalScale(730),
                    height: verticalScale(277),
                    opacity: 0.8,
                    
                }}
                resizeMode="stretch"
            />
            <Image
                source={require('../../assets/images/bgTop.png')}
                style={{
                    position: 'absolute',
                    bottom: 0,
                    alignSelf: 'center',
                    width: horizontalScale(730),
                    height: verticalScale(277),
                    opacity: 0.8,
                    transform: [{ rotate: '180deg' }],
                }}
                resizeMode="stretch"
            />
        </View>
    );

}
    