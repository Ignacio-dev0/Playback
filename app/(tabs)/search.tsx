import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Search } from 'lucide-react-native';
import { searchMusic } from '../../services/api';
import ItemDetailModal from '../../components/ItemDetailModal';

export default function SearchScreen() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        try {
            const data = await searchMusic(query);
            setResults(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.itemContainer} onPress={() => setSelectedItem(item)}>
            <Image
                source={{ uri: item.cover_art_url || 'https://via.placeholder.com/60' }}
                style={styles.coverImage}
            />
            <View style={styles.itemInfo}>
                <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.itemArtist}>{item.artist_name}</Text>
                <Text style={styles.itemYear}>{item.type.toUpperCase()} • {item.release_year}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.searchBarContainer}>
                <Search color="#888" size={20} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar canciones, álbumes, artistas..."
                    placeholderTextColor="#888"
                    value={query}
                    onChangeText={setQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#00ff88" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item, index) => item.spotify_id || index.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            {selectedItem && (
                <ItemDetailModal
                    visible={!!selectedItem}
                    item={selectedItem}
                    onClose={() => setSelectedItem(null)}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        margin: 16,
        borderRadius: 8,
        paddingHorizontal: 12,
    },
    searchIcon: { marginRight: 8 },
    searchInput: {
        flex: 1,
        color: '#fff',
        height: 48,
        fontSize: 16,
    },
    listContainer: { paddingBottom: 20 },
    itemContainer: {
        flexDirection: 'row',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    coverImage: { width: 60, height: 60, borderRadius: 4, marginRight: 12 },
    itemInfo: { flex: 1, justifyContent: 'center' },
    itemTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    itemArtist: { color: '#bbb', fontSize: 14 },
    itemYear: { color: '#888', fontSize: 12, marginTop: 4 },
});
