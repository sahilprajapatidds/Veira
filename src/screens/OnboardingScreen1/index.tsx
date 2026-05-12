// // import React from 'react';
// // import { View, Text, TouchableOpacity, SafeAreaView, StatusBar, Image, ImageBackground } from 'react-native';
// // import { useNavigation } from '@react-navigation/native';
// // import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// // import { RootStackParamList } from '../../navigation/types';
// // import { styles } from './style';
// // import { horizontalScale, verticalScale } from '../../utils/responsive';

// // type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'FirstOnboarding'>;

// // export const OnboardingScreen1 = () => {
// //   const navigation = useNavigation<OnboardingScreenNavigationProp>();

// //   const handleSkip = () => {
// //     navigation.replace('MainTabs', { screen: 'HomeTab' });
// //   };

// //   const handleNext = () => {
// //     navigation.navigate('SecondOnboarding')
// //   };

// //   return (

// //     <View style={styles.container}>
// //       <StatusBar barStyle="dark-content" backgroundColor="#ffe8ef" translucent={false} />
// // <SafeAreaView>
// //       {/* Top Graphic Section using ImageBackground */}
// //       <View style={styles.topSection}>
// //         <ImageBackground
// //           source={require('../../assets/images/bg.png')}
// //           style={styles.ellipseBackground}
// //         // imageStyle={styles.ellipseImageStyle}
// //         >
// //           <ImageBackground
// //             tintColor={'#faa3bd'}
// //             source={require('../../assets/images/tickBg.png')}
// //             style={{ width: horizontalScale(100), height: horizontalScale(118), alignItems: 'center', justifyContent: 'center', marginBottom: verticalScale(50) }}
// //             imageStyle={styles.ellipseImageStyle}
// //           >
// //             <Image
// //               tintColor={'white'}
// //               source={require('../../assets/images/tick.png')}
// //               style={{ width: horizontalScale(43), height: horizontalScale(34) }}
// //             />

// //           </ImageBackground>
// //           {/* Put the Shield inside the Ellipse */}
// //         </ImageBackground>
// //       </View>

// //       {/* Bottom Glowing Ellipse */}
// //       <Image
// //         source={require('../../assets/images/bottomBg.png')}
// //         style={{
// //           position: 'absolute',
// //           bottom: 0,
// //           alignSelf: 'center',
// //           width: horizontalScale(730),
// //           height: verticalScale(277),
// //           opacity: 0.8,
// //         }}
// //         resizeMode="stretch"
// //       />

// //       {/* Bottom Text and Controls */}
// //       <View style={styles.bottomSection}>
// //         <View style={styles.textContainer}>
// //           <Text style={styles.title}>Stay safe when you're alone</Text>
// //           <Text style={styles.subtitle}>
// //             Move freely, with confidence designed for women who move independently
// //           </Text>
// //         </View>
// //         <View style={styles.paginationContainer}>
// //           <View style={styles.dotActive} />
// //           <View style={styles.dotInactive} />
// //           <View style={styles.dotInactive} />
// //         </View>

// //         <View style={styles.buttonContainer}>
// //           <TouchableOpacity style={styles.btnSkip} onPress={handleSkip} activeOpacity={0.7}>
// //             <Text style={styles.btnSkipText}>Skip</Text>
// //           </TouchableOpacity>
// //           <TouchableOpacity style={styles.btnNext} onPress={handleNext} activeOpacity={0.7}>
// //             <Text style={styles.btnNextText}>Next</Text>
// //           </TouchableOpacity>
// //         </View>
// //       </View>
// //         </SafeAreaView>
// //     </View>
// //   );
// // };


// import React from 'react';
// import { View, Text, TouchableOpacity, StatusBar, Image, ImageBackground } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../../navigation/types';
// import { styles } from './style';
// import { horizontalScale, verticalScale } from '../../utils/responsive';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { SafeAreaView } from 'react-native-safe-area-context';

// import { setAppLaunched } from '../../utils/storage';

// type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'FirstOnboarding'>;

// interface OnboardingScreen1Props {
//   onNext: () => void;
//   onSkip: () => void;
// }

// export const OnboardingScreen1 = ({ onNext, onSkip }: OnboardingScreen1Props) => {
//   const navigation = useNavigation<OnboardingScreenNavigationProp>();
//   const insets = useSafeAreaInsets();

//   const handleSkip = async () => {
//     onSkip();
//   };

//   const handleNext = () => {
//     onNext();
//   };

//   return (
//     <SafeAreaView style={styles.container} edges={['bottom']}>
//       <StatusBar translucent backgroundColor="transparent" />
//       <View style={styles.contentContainer}>
//         <View style={[styles.topSection]}>
//           <ImageBackground
//             source={require('../../assets/images/bg.png')}
//             style={styles.ellipseBackground}
//             imageStyle={styles.ellipseImageStyle}
//           >
//             <ImageBackground
//               tintColor={'#faa3bd'}
//               source={require('../../assets/images/tickBg.png')}
//               style={styles.tickBackground}
//               imageStyle={styles.ellipseImageStyle}
//             >
//               <Image
//                 tintColor={'white'}
//                 source={require('../../assets/images/tick.png')}
//                 style={styles.tickIcon}
//               />

//             </ImageBackground>
//           </ImageBackground>
//         </View>

//         {/* Bottom Glowing Ellipse */}
//         <Image
//           source={require('../../assets/images/bottomBg.png')}
//           style={styles.bottomBg}
//           resizeMode="stretch"
//         />

//         {/* Bottom Text and Controls */}
//         <View style={[styles.bottomSection, { paddingBottom: insets.bottom + verticalScale(16) }]}>
//           <View style={styles.textContainer}>
//             <Text style={styles.title}>Stay safe when you're alone</Text>
//             <Text style={styles.subtitle}>
//               Move freely, with confidence designed for{'\n'}women who move independently
//             </Text>
//           </View>

//           {/* Pagination Dots */}
//           <View style={styles.paginationContainer}>
//             <View style={styles.dotActive} />
//             <View style={styles.dotInactive} />
//             <View style={styles.dotInactive} />
//           </View>

//           {/* Action Buttons */}
//           <View style={[styles.buttonContainer, { paddingBottom: Math.max(insets.bottom, verticalScale(20)) }]}>
//             <TouchableOpacity style={styles.btnSkip} onPress={handleSkip} activeOpacity={0.7}>
//               <Text style={styles.btnSkipText}>Skip</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.btnNext} onPress={handleNext} activeOpacity={0.7}>
//               <Text style={styles.btnNextText}>Next</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// };


import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, StatusBar, Image, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setAppLaunched } from '../../utils/storage';

type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'SecondOnboarding'>;

interface OnboardingScreen1Props {
  onNext: () => void;
  onSkip: () => void;
}

export const OnboardingScreen1 = ({ onNext, onSkip }: OnboardingScreen1Props) => {
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  const insets = useSafeAreaInsets();

  const handleSkip = async () => {
    onSkip();
  };

  const handleNext = () => {
    onNext();
  };

  return (
    <View style={styles.contentContainer}>
      {/* Top Graphic Section using ImageBackground */}
      <View style={styles.topSection}>
        <ImageBackground
          source={require('../../assets/images/bg.png')}
          style={styles.ellipseBackground}
          imageStyle={styles.ellipseImageStyle}
        >
          <Image
            tintColor={'white'}
            source={require('../../assets/images/notification-bing.png')}
            style={styles.mainGraphic}
          />
        </ImageBackground>
      </View>

      {/* Bottom Glowing Ellipse */}
      <Image source={require('../../assets/images/bottomBg.png')} style={styles.bottomBg} resizeMode="stretch" />

      {/* Bottom Text and Controls */}
      <View style={styles.bottomSection}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Stay safe when you're alone</Text>
          <Text style={styles.subtitle}> Move freely, with confidence designed for women who move independently </Text>
        </View>

        {/* Pagination Dots */}
        <View style={styles.paginationContainer}>
          <View style={styles.dotActive} />
          <View style={styles.dotInactive} />
          <View style={styles.dotInactive} />
        </View>

        {/* Action Buttons */}
        <View style={[styles.buttonContainer, { paddingBottom: Math.max(insets.bottom, verticalScale(20)) }]}>
          <TouchableOpacity style={styles.btnSkip} onPress={handleSkip} activeOpacity={0.7}>
            <Text style={styles.btnSkipText}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnNext} onPress={handleNext} activeOpacity={0.7}>
            <Text style={styles.btnNextText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
