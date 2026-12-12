package com.mornfire.ymondf.mc.prelude;

import com.mornfire.ymondf.core.ModId;
import com.mornfire.ymondf.mc.entity.ModPreludeEntities;
import com.mornfire.ymondf.mc.entity.NpcEntity;
import com.mornfire.ymondf.mc.world.SiteData;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.levelgen.Heightmap;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.ChunkEvent;

@EventBusSubscriber(modid = ModId.MOD_ID)
public final class NpcSpawner {
    private record Site(String id, String stationKey, int x, int z) {
    }

    private static final Site[] SITES = {
        new Site("npc_a", "station_a", 280, -260),
        new Site("npc_b", "station_b", 340, 300),
        new Site("npc_c", "station_c", -320, 120)
    };

    private static final Map<String, UUID> TRACKED = new HashMap<>();

    private static final Map<String, Long> COOLDOWN = new HashMap<>();
    private static final int CAVITY_FLOOR_MARGIN = 2;

    private static final int MAX_ROOF_THICKNESS = 8;
    private static final int COOLDOWN_TICKS = 600;

    @SubscribeEvent
    public static void onChunkLoad(ChunkEvent.Load event) {
        if (!(event.getLevel() instanceof ServerLevel level) || level.dimension() != Level.OVERWORLD) {
            return;
        }
        ChunkPos loaded = event.getChunk().getPos();
        for (Site site : SITES) {
            BlockPos at = station(level, site);
            if (loaded.x == (at.getX() >> 4) && loaded.z == (at.getZ() >> 4)) {
                place(level, site);
            }
        }
    }

    private static BlockPos station(ServerLevel level, Site site) {
        SiteData data = SiteData.get(level);
        BlockPos pos = data.has(site.stationKey()) ? data.get(site.stationKey())
                : new BlockPos(site.x(), 0, site.z());
        return pos;
    }

    private static void place(ServerLevel level, Site site) {
        BlockPos at = station(level, site);
        int x = at.getX();
        int z = at.getZ();
        if (!stationExists(level, x, z)) {
            return;
        }
        if (!level.isLoaded(new BlockPos(x, level.getMinBuildHeight() + 1, z))) {
            return;
        }
        Long lastSpawn = COOLDOWN.get(site.id());
        if (lastSpawn != null && level.getGameTime() - lastSpawn < COOLDOWN_TICKS) {
            return;
        }
        UUID tracked = TRACKED.get(site.id());
        if (tracked != null) {
            boolean alive = !level.getEntitiesOfClass(NpcEntity.class, box(x, z),
                    npc -> npc.getUUID().equals(tracked)).isEmpty();
            if (alive) {
                return;
            }
            TRACKED.remove(site.id());
        }

        for (NpcEntity existing : level.getEntitiesOfClass(NpcEntity.class, box(x, z))) {
            if (site.id().equals(existing.npcId())) {
                TRACKED.put(site.id(), existing.getUUID());
                return;
            }
        }
        int columnX = x + 3;
        int columnZ = z + 3;
        int ground = level.getHeight(Heightmap.Types.MOTION_BLOCKING_NO_LEAVES, columnX, columnZ);
        int standY = stationStandY(level, columnX, columnZ, ground);
        NpcEntity npc = ModPreludeEntities.NPC.get().create(level);
        if (npc == null) {
            return;
        }
        npc.setPersistenceRequired();
        npc.setNpcId(site.id());
        npc.moveTo(x + 3.5D, standY, z + 3.5D, level.random.nextFloat() * 360.0F, 0.0F);
        level.addFreshEntity(npc);
        TRACKED.put(site.id(), npc.getUUID());
        COOLDOWN.put(site.id(), level.getGameTime());
        Player nearest = level.getNearestPlayer(x, 64.0D, z, 96.0D, false);
        if (nearest != null) {
            npc.getLookControl().setLookAt(nearest, 30.0F, 30.0F);
        }
    }

    private static net.minecraft.world.phys.AABB box(int x, int z) {
        return new net.minecraft.world.phys.AABB(
                x - 64, -64, z - 64, x + 64, 320, z + 64);
    }

    private static boolean stationExists(ServerLevel level, int x, int z) {
        int top = level.getHeight(Heightmap.Types.MOTION_BLOCKING_NO_LEAVES, x, z) + 14;
        for (int dx = -16; dx <= 16; dx += 4) {
            for (int dz = -16; dz <= 16; dz += 4) {
                for (int y = top; y > top - 44; y--) {
                    if (y <= level.getMinBuildHeight()) {
                        break;
                    }
                    if (level.getBlockState(new BlockPos(x + dx, y, z + dz))
                            .is(Blocks.CHISELED_STONE_BRICKS)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    private static int stationStandY(ServerLevel level, int x, int z, int ground) {
        int minY = level.getMinBuildHeight() + CAVITY_FLOOR_MARGIN;
        int y = ground - 1;
        int roof = 0;
        while (y > minY && roof < MAX_ROOF_THICKNESS
                && !level.getBlockState(new BlockPos(x, y, z)).isAir()) {
            y--;
            roof++;
        }
        if (y <= minY || roof >= MAX_ROOF_THICKNESS) {
            return ground;
        }
        while (y > minY && level.getBlockState(new BlockPos(x, y, z)).isAir()) {
            y--;
        }
        if (y <= minY) {
            return ground;
        }
        return y + 1;
    }

    private NpcSpawner() {
    }
}
