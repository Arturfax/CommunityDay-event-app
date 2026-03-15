import React, { useState } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Button, Dialog, List, Portal } from 'react-native-paper';
import { COUNTRIES } from '../utils/constants';
import { getFlagEmoji } from '../utils/helpers';

type CountryOption = (typeof COUNTRIES)[number];

interface CountryPickerFieldProps {
  label: string;
  placeholder: string;
  selectedCountryCode: string;
  selectedCountryName: string;
  onSelect: (countryCode: string, countryName: string) => void;
  buttonStyle?: StyleProp<ViewStyle>;
}

export function CountryPickerField({
  label,
  placeholder,
  selectedCountryCode,
  selectedCountryName,
  onSelect,
  buttonStyle,
}: CountryPickerFieldProps): React.JSX.Element {
  const [visible, setVisible] = useState(false);

  const selectedLabel =
    selectedCountryCode && selectedCountryName
      ? `${getFlagEmoji(selectedCountryCode)} ${selectedCountryName}`
      : placeholder;

  function handleSelect(country: CountryOption): void {
    onSelect(country.code, country.name);
    setVisible(false);
  }

  return (
    <>
      <Button mode="outlined" onPress={() => setVisible(true)} style={buttonStyle} icon="flag">
        {selectedLabel}
      </Button>

      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>{label}</Dialog.Title>
          <Dialog.ScrollArea style={styles.scrollArea}>
            <ScrollView keyboardShouldPersistTaps="handled">
              {COUNTRIES.map((country) => (
                <List.Item
                  key={country.code}
                  title={`${getFlagEmoji(country.code)} ${country.name}`}
                  onPress={() => handleSelect(country)}
                  right={(props) =>
                    selectedCountryCode === country.code ? (
                      <List.Icon {...props} icon="check" />
                    ) : null
                  }
                />
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}

const styles = StyleSheet.create({
  scrollArea: {
    maxHeight: 320,
    paddingHorizontal: 0,
  },
});
