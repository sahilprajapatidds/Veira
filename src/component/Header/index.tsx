import { Image, Text, TouchableOpacity, View } from "react-native";
import { horizontalScale } from "../../utils/responsive";
import { styles } from "./style";

export const Header = ({ handleBack, fromContact, hideSkip }: any) => {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", }}>
            <TouchableOpacity onPress={handleBack} activeOpacity={0.7} style={styles.backButton}>
                <Image
                    source={require('../../assets/images/back.png')}
                    style={[styles.backIcon, { width: horizontalScale(48), height: horizontalScale(48) }]}
                />
            </TouchableOpacity>

            {/* {(!fromContact && !hideSkip) && <TouchableOpacity onPress={handleBack} activeOpacity={0.7} style={{ justifyContent: 'center', alignItems: "center", marginBottom: 20 }} >
                <Text style={{ fontFamily: 'InstrumentSans-SemiBold', fontSize: horizontalScale(15), color: '#F66390', }}>
                    Skip
                </Text>
            </TouchableOpacity>} */}
        </View>
    );
}