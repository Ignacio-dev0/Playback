import React, { useContext, useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator } from 'react-native';
import { AuthContext } from '../../services/AuthContext';
import api from '../../services/api';
import { useFocusEffect } from 'expo-router';

export default function ActivityScreen() {
    const { user } = useContext(AuthContext);
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            fetchActivity();
        }, [])
    );

    const fetchActivity = async () => {
        try {
            const response = await api.get('/social/activity');
            // Format data into what the UI expects (or use direct fields)
            const formatted = response.data.map((item: any) => ({
                id: item.listen_id,
                user: item.username,
                action: item.review_text ? 'escribió una reseña de' : 'escuchó',
                item: item.item_title,
                rating: item.rating ? parseFloat(item.rating) : null,
                time: new Date(item.listened_at).toLocaleDateString(), // simplified
                cover: item.cover_art_url || 'https://via.placeholder.com/60'
            }));
            setActivity(formatted);
        } catch (error) {
            console.error('Error fetching activity:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.activityItem}>
            <View style={styles.userAvatar} />
            <View style={styles.activityContent}>
                <Text style={styles.activityText}>
                    <Text style={styles.bold}>{item.user}</Text> {item.action} <Text style={styles.bold}>{item.item}</Text>
                </Text>
                {item.rating && <Text style={styles.ratingText}>⭐ {item.rating}/5</Text>}
                <Text style={styles.timeText}>Hace {item.time}</Text>
            </View>
            <Image source={{ uri: item.cover }} style={styles.coverImage} />
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Actividad Reciente</Text>
            </View>
            {loading ? (
                <ActivityIndicator size="large" color="#00ff88" style={{ marginTop: 20 }} />
            ) : activity.length === 0 ? (
                <Text style={{ color: '#888', textAlign: 'center', marginTop: 20 }}>Aún no hay actividad reciente.</Text>
            ) : (
                <FlatList
                    data={activity}
                    keyExtractor={item => item.id.toString()}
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
    listContainer: { padding: 16 },
    activityItem: {
        flexDirection: 'row',
        marginBottom: 20,
        backgroundColor: '#1E1E1E',
        padding: 12,
        borderRadius: 8
    },
    userAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#333', marginRight: 12 },
    activityContent: { flex: 1, justifyContent: 'center' },
    activityText: { color: '#ddd', fontSize: 14, lineHeight: 20 },
    bold: { fontWeight: 'bold', color: '#fff' },
    ratingText: { color: '#00ff88', fontSize: 12, marginTop: 4, fontWeight: 'bold' },
    timeText: { color: '#666', fontSize: 12, marginTop: 8 },
    coverImage: { width: 50, height: 50, borderRadius: 4, marginLeft: 12 }
});
