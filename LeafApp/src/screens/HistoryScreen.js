import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { API_ENDPOINTS, BASE_URL } from '../api/config';
import axios from 'axios';

const HistoryScreen = () => {
    const { t } = useTranslation();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = useSelector(state => state.auth.token);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            // Include token if available for authentication (optional based on backend setup)
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const response = await axios.get(API_ENDPOINTS.HISTORY, { headers });
            
            // Map backend data to frontend format
            const formattedHistory = response.data.map(item => ({
                id: item.id,
                imageUri: item.image_path.startsWith('http') ? item.image_path : `${BASE_URL}/${item.image_path.replace(/\\/g, '/')}`,
                diseaseName: item.predicted_disease,
                confidence: item.confidence_score,
                date: item.timestamp,
                treatment: 'See details in analysis tab.', // Or fetch explanation if the backend provides it in history
            }));

            // Sort by newest first
            formattedHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
            setHistory(formattedHistory);
        } catch (error) {
            console.error('Error fetching history:', error);
            // Fallback could be showing local redux history if needed
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.imageUri }} style={styles.image} />
            <View style={styles.infoContainer}>
                <View style={styles.headerRow}>
                    <Text style={styles.diseaseName} numberOfLines={1}>{item.diseaseName}</Text>
                    <View style={styles.confidenceBadge}>
                        <Text style={styles.confidenceText}>{(item.confidence * 100).toFixed(0)}%</Text>
                    </View>
                </View>
                <Text style={styles.date}>
                    <Ionicons name="calendar-outline" size={12} color="#666" /> {new Date(item.date).toLocaleDateString()}
                </Text>
                <Text style={styles.treatmentPreview} numberOfLines={2}>
                    {item.treatment || t('noTreatmentInfo')}
                </Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#e0f7fa', '#f1f8e9', '#ffffff']}
                style={styles.gradientBackground}
            />
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>{t('scanHistory')}</Text>
                <Text style={styles.headerSubtitle}>{t('scanHistorySubtitle')}</Text>
            </View>

            {loading ? (
                <View style={[styles.emptyContainer, { justifyContent: 'center' }]}>
                    <ActivityIndicator size="large" color="#2E7D32" />
                    <Text style={{ marginTop: 10, color: '#666' }}>Loading history...</Text>
                </View>
            ) : history.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="leaf-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>{t('noScans')}</Text>
                    <Text style={styles.emptySubText}>{t('startScanning')}</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item) => item.id ? item.id.toString() : Math.random().toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    refreshing={loading}
                    onRefresh={fetchHistory}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    gradientBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '100%',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: '#e8f5e9', // Light green background
        // Removed borders and shadows to remove "box" look
        paddingBottom: 25,
        marginBottom: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1b5e20',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    listContainer: {
        padding: 20,
        paddingTop: 10,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 16,
        marginBottom: 16,
        flexDirection: 'row',
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    image: {
        width: 100,
        height: '100%',
        backgroundColor: '#eee',
    },
    infoContainer: {
        flex: 1,
        padding: 15,
        justifyContent: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    diseaseName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
        marginRight: 10,
    },
    confidenceBadge: {
        backgroundColor: '#e8f5e9',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    confidenceText: {
        fontSize: 12,
        color: '#2e7d32',
        fontWeight: 'bold',
    },
    date: {
        fontSize: 12,
        color: '#888',
        marginBottom: 8,
    },
    treatmentPreview: {
        fontSize: 13,
        color: '#555',
        lineHeight: 18,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#888',
        marginTop: 20,
    },
    emptySubText: {
        fontSize: 14,
        color: '#aaa',
        textAlign: 'center',
        marginTop: 10,
    },
});

export default HistoryScreen;
