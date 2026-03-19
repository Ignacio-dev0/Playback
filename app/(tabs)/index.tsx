import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator } from 'react-native';
import api from '../../services/api';
import { Star } from 'lucide-react-native';
import { AuthContext } from '../../services/AuthContext';
import { useContext, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';

export default function DiaryScreen() {
    const [diary, setDiary] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useFocusEffect(
        useCallback(() => {
            if (user) {
                fetchDiary();
            }
        }, [user])
    );

    const fetchDiary = async () => {
        try {
            const response = await api.get(`/listens/user/${user.id}`);
            setDiary(response.data);
        } catch (error) {
            console.error('Error fetching diary:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.itemContainer}>
            <Image
                source={{ uri: item.cover_art_url || 'https://via.placeholder.com/60' }}
                style={styles.coverImage}
            />
            <View style={styles.itemInfo}>
                <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.itemArtist}>{item.artist_name}</Text>
                <View style={styles.listenDetails}>
                    <Text style={styles.dateText}>{new Date(item.listened_at).toLocaleDateString()}</Text>
                    {item.is_relisten && <Text style={styles.relistenText}>↻ Relisten</Text>}
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Tu Diario Musical</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#00ff88" style={{ marginTop: 20 }} />
            ) : diary.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Aún no has registrado nada.</Text>
                    <Text style={styles.emptySubText}>Busca una canción y añádela a tu historial.</Text>
                </View>
            ) : (
                <FlatList
                    data={diary}
                    keyExtractor={(item, index) => item.id || index.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: { padding: 16, backgroundColor: '#1A1A1A', borderBottomWidth: 1, borderBottomColor: '#333' },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    emptyText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
    emptySubText: { color: '#888', fontSize: 14, textAlign: 'center' },
    listContainer: { paddingBottom: 20 },
    itemContainer: {
        flexDirection: 'row',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    coverImage: { width: 60, height: 60, borderRadius: 4, marginRight: 12 },
    itemInfo: { flex: 1, justifyContent: 'center' },
    itemTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 2 },
    itemArtist: { color: '#bbb', fontSize: 14, marginBottom: 4 },
    listenDetails: { flexDirection: 'row', alignItems: 'center' },
    dateText: { color: '#666', fontSize: 12, marginRight: 8 },
    relistenText: { color: '#00ff88', fontSize: 12, fontWeight: 'bold' },
});
