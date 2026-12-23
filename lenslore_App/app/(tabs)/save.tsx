import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, Clock, Heart, MapPin, MoreVertical, Plus, Route, Search, Sparkles } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import apiClient, { getImageUrl } from '../../apiClient';
import { getCurrentUserId } from '../../utils/auth';

export default function SaveScreen() {
    const router = useRouter();

    // STATE YÖNETİMİ
    const [trips, setTrips] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Tümü');
    const [searchText, setSearchText] = useState('');

    const TABS = ['Tümü', 'Planlananlar', 'Tamamlananlar'];

    // GERÇEK VERİ ÇEKME: Kullanıcının kaydettiği gönderileri LensLore.API'den çeker
    const fetchSavedTrips = useCallback(async () => {
        const userId = await getCurrentUserId();
        if (!userId) {
            setTrips([]);
            setLoading(false);
            return;
        }

        try {
            const response = await apiClient.get('/savedposts');
            const loadedTrips = response.data.map((data: any) => ({
                id: data.postId,
                title: data.title || 'İsimsiz Rota',
                location: data.city || 'Bilinmiyor',
                image: getImageUrl(data.imageUrl) || 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e', // Varsayılan resim
                tag: data.tag || 'PLANLANAN',
                tagColor: data.tag === 'TAMAMLANDI' ? '#10b981' : '#71717a',
                tagIcon: data.tag === 'AI ROUTE',
                duration: 'Planlanmadı', // Opsiyonel detaylar
                distance: 'Bilinmiyor',
                stops: '1 Durak',
                isLiked: false,
                actionText: data.tag === 'TAMAMLANDI' ? 'Ayak İzlerini Gör' : 'Planı Görüntüle',
                actionType: 'secondary',
                hasAddButton: data.tag === 'TAMAMLANDI',
                originalPost: data // Detaya giderken lazım olur diye orijinali saklıyoruz
            }));
            setTrips(loadedTrips);
        } catch (error) {
            console.log("Kayıtlı geziler alınamadı:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchSavedTrips();
        }, [fetchSavedTrips])
    );

    // FİLTRELEME & ARAMA MANTIĞI
    const filteredTrips = trips.filter(trip => {
        const matchesSearch = trip.title.toLowerCase().includes(searchText.toLowerCase()) ||
            trip.location.toLowerCase().includes(searchText.toLowerCase());
        let matchesTab = true;
        if (activeTab === 'Planlananlar') {
            matchesTab = trip.tag === 'PLANLANAN' || trip.tag === 'AI ROUTE';
        } else if (activeTab === 'Tamamlananlar') {
            matchesTab = trip.tag === 'TAMAMLANDI';
        }
        return matchesSearch && matchesTab;
    });

    // AKSİYON BUTONU YÖNLENDİRMESİ
    const handleActionClick = (trip: any) => {
        if (trip.tag === 'PLANLANAN' || trip.tag === 'AI ROUTE') {
            // Planlanan mekana tıklayınca özel Plan Detay sayfasına yolla
            router.push({ pathname: "/plan-detail", params: { ...trip.originalPost, id: trip.id } });
        } else if (trip.tag === 'TAMAMLANDI') {
            // Tamamlanan mekana tıklayınca Profil (Ayak İzlerim) sekmesine yolla
            router.push('/(tabs)/profile');
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#F06418" />
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
                        <ArrowLeft size={24} color="#F06418" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Gezilerim</Text>
                </View>
                <TouchableOpacity style={styles.iconButton}>
                    <MoreVertical size={24} color="#909091" />
                </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
                <Search size={22} color="#94A3B8" />
                <TextInput placeholder='Rotalarda ara...' placeholderTextColor="#94A3B8" style={styles.searchInput} value={searchText} onChangeText={setSearchText} />
            </View>

            <View style={styles.tabsContainer}>
                {TABS.map((tab) => (
                    <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab && styles.activeTab]} onPress={() => setActiveTab(tab)}>
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {filteredTrips.length === 0 ? (
                    <View style={{ alignItems: 'center', marginTop: 50 }}>
                        <Text style={{ color: '#909091', fontFamily: 'Outfit_400Regular', fontSize: 16 }}>
                            {activeTab === 'Planlananlar' ? 'Henüz planlanmış bir rotan yok.' : 'Kayıt bulunamadı.'}
                        </Text>
                    </View>
                ) : (
                    filteredTrips.map((item) => (
                        <View key={item.id} style={styles.card}>
                            <View style={styles.imageContainer}>
                                <Image source={{ uri: item.image }} style={styles.cardImage} />
                                <View style={[styles.tagBadge, { backgroundColor: item.tagColor }]}>
                                    {item.tagIcon && <Sparkles size={12} color="white" style={{ marginRight: 4 }} />}
                                    <Text style={styles.tagText}>{item.tag}</Text>
                                </View>
                            </View>

                            <View style={styles.cardBody}>
                                <View style={styles.cardHeaderRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.cardTitle}>{item.title}</Text>
                                        <Text style={styles.cardSubtitle}>{item.location}</Text>
                                    </View>
                                    <TouchableOpacity>
                                        <Heart size={22} color={item.isLiked ? "#F06418" : "#909091"} fill={item.isLiked ? "#F06418" : "none"} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.statsRow}>
                                    <View style={styles.statItem}><Clock size={14} color="#909091" /><Text style={styles.statText}>{item.duration}</Text></View>
                                    <View style={styles.statItem}><Route size={14} color="#909091" /><Text style={styles.statText}>{item.distance}</Text></View>
                                    <View style={styles.statItem}><MapPin size={14} color="#909091" /><Text style={styles.statText}>{item.stops}</Text></View>
                                </View>

                                <View style={styles.actionRow}>
                                    <TouchableOpacity onPress={() => handleActionClick(item)} style={[styles.actionButton, item.actionType === 'primary' ? styles.btnPrimary : styles.btnSecondary, item.hasAddButton && { flex: 1, marginRight: 15 }]}>
                                        <Text style={[styles.actionButtonText, item.actionType === 'primary' ? styles.btnTextPrimary : styles.btnTextSecondary]}>{item.actionText}</Text>
                                    </TouchableOpacity>

                                    {item.hasAddButton && (
                                        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/(tabs)/create')}>
                                            <Plus size={24} color="white" />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0D0906',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 20,
        backgroundColor: '#0D0906',
        borderBottomWidth: 1,
        borderColor: '#2A1B14',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    title: {
        color: 'white',
        fontSize: 18,
        fontFamily: 'Outfit_700Bold',
    },
    iconButton: {
        padding: 5,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A1B14',
        marginHorizontal: 20,
        marginVertical: 15,
        borderRadius: 16,
        paddingHorizontal: 15,
        height: 55,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontFamily: 'Outfit_400Regular',
        fontSize: 16,
        marginLeft: 10,
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 20,
        borderBottomWidth: 1,
        borderColor: '#2A1B14',
    },
    tab: {
        paddingVertical: 12,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#F06418',
    },
    tabText: {
        color: '#909091',
        fontSize: 15,
        fontFamily: 'Outfit_600SemiBold',
    },
    activeTabText: {
        color: '#F06418',
        fontFamily: 'Outfit_700Bold',
    },
    scrollContent: {
        paddingTop: 20,
        paddingBottom: 100,
    },
    card: {
        marginBottom: 30,
        paddingHorizontal: 20,
    },
    imageContainer: {
        width: '100%',
        height: 180,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 15,
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    tagBadge: {
        position: 'absolute',
        top: 10,
        left: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 6,
    },
    tagText: {
        color: 'white',
        fontSize: 10,
        fontFamily: 'Outfit_700Bold',
    },
    cardBody: {
        paddingHorizontal: 2,
    },
    cardHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    cardTitle: {
        color: 'white',
        fontSize: 18,
        fontFamily: 'Outfit_700Bold',
        marginBottom: 4,
    },
    cardSubtitle: {
        color: '#909091',
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        marginBottom: 15,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        color: '#909091',
        fontSize: 12,
        fontFamily: 'Outfit_400Regular',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionButton: {
        height: 45,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
    },
    btnPrimary: {
        backgroundColor: '#F06418',
    },
    btnSecondary: {
        backgroundColor: '#2A1B14',
    },
    actionButtonText: {
        fontSize: 14,
    },
    btnTextPrimary: {
        color: 'white',
        fontFamily: 'Outfit_700Bold',
    },
    btnTextSecondary: {
        color: 'white',
        fontFamily: 'Outfit_600SemiBold',
    },
    addButton: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        backgroundColor: '#F06418',
        justifyContent: 'center',
        alignItems: 'center',
    }
});
