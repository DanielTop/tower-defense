import { events, scene, WIDTH, HEIGHT } from '@/config'
import Enemy from '@/Models/Enemy/Enemy'
import ZombieEnemy from '@/Models/Enemy/ZombieEnemy'
import FemaleZombieEnemy from '@/Models/Enemy/FemaleZombieEnemy'
import FastZombie from '@/Models/Enemy/FastZombie'
import TankZombie from '@/Models/Enemy/TankZombie'
import BossZombie from '@/Models/Enemy/BossZombie'
import ArmoredZombie from '@/Models/Enemy/ArmoredZombie'
import FlyingEnemy from '@/Models/Enemy/FlyingEnemy'
import ArrowTower from '@/Models/Tower/ArrowTower'
import Tower from '@/Models/Tower/Tower'
import Button from '@/Models/Buttons/Button'
import ArrowTowerButton from '@/Models/Buttons/ArrowTowerButton'
import Placeholder from '@/Models/Placeholder'
import MagicTowerButton from '@/Models/Buttons/MagicTowerButton'
import MagicTower from '@/Models/Tower/MagicTower'
import CannonTowerButton from '@/Models/Buttons/CannonTowerButton'
import CannonTower from '@/Models/Tower/CannonTower'
import IceTowerButton from '@/Models/Buttons/IceTowerButton'
import IceTower from '@/Models/Tower/IceTower'
import FireTowerButton from '@/Models/Buttons/FireTowerButton'
import FireTower from '@/Models/Tower/FireTower'
import GoldFarmButton from '@/Models/Buttons/GoldFarmButton'
import GoldFarm from '@/Models/Buildings/GoldFarm'
import { getLevelConfig, saveLevelProgress, LevelConfig } from '@/modules/levels'

const DEFAULT_START_GOLD = 50
const WAVE_INTERVAL = 20000 // новая волна каждые 20 сек
const ENEMIES_PER_WAVE = 6
const DEFAULT_MAX_WAVES = 10

export default class GameScene extends Phaser.Scene {
    private enemies: Enemy[] = []
    private towers: Tower[] = []
    private buildings: GoldFarm[] = []
    private buttons: Button[] = []
    private selectedBuilding?: 'arrow' | 'magic' | 'cannon' | 'ice' | 'fire' | 'goldFarm'
    private placeholders: Placeholder[] = []
    private goldText?: Phaser.GameObjects.Text
    private waveText?: Phaser.GameObjects.Text
    private gold: number = DEFAULT_START_GOLD
    private refreshButton?: Phaser.GameObjects.Image
    private currentWave: number = 1
    private waveTimer?: number
    private levelConfig?: LevelConfig
    private levelId: number = 1
    private maxWaves: number = DEFAULT_MAX_WAVES
    private enemyMultiplier: number = 1
    private gameSpeed: number = 1
    private speedButtons: Phaser.GameObjects.Text[] = []

    public constructor() {
        super(scene.GameScene)
    }

    public getEnemies(): Enemy[] {
        return this.enemies
    }

    public getTowers(): Tower[] {
        return this.towers
    }

    public init(data?: { levelId?: number }): void {
        this.enemies = []
        this.towers = []
        this.buildings = []
        this.buttons = []
        this.selectedBuilding = undefined
        this.placeholders = []
        this.goldText = undefined
        this.waveText = undefined

        // Загружаем конфиг уровня
        this.levelId = data?.levelId || 1
        this.levelConfig = getLevelConfig(this.levelId)

        this.gold = this.levelConfig?.startGold || DEFAULT_START_GOLD
        this.maxWaves = this.levelConfig?.waves || DEFAULT_MAX_WAVES
        this.enemyMultiplier = this.levelConfig?.enemyMultiplier || 1
        this.currentWave = 1

        if (this.waveTimer) {
            clearInterval(this.waveTimer)
        }

        this.gameSpeed = 1
        this.speedButtons = []
    }

    public create(): void {
        this.sound.stopAll()

        this.add.image(0, 0, 'map')
            .setOrigin(0, 0)
            .setDisplaySize(WIDTH, HEIGHT)

        this.sound.play('actionMusic', { loop: true, volume: 0.5 })

        this.add.image(220, 450, 'castle')
            .setOrigin(0, 0)

        this.buttons = [
            ArrowTowerButton.spawn(this),
            MagicTowerButton.spawn(this),
            GoldFarmButton.spawn(this),
            CannonTowerButton.spawn(this),
            IceTowerButton.spawn(this),
            FireTowerButton.spawn(this),
        ]

        this.placeholders = Placeholder.spawnAll(this)
        this.spawnWave()

        this.placeRefreshButton()
        this.addClickEventForTowerButtons()
        this.handlePlaceholderClicks()
        this.listenForGoldEvents()
        this.displayGold()
        this.displayWave()
        this.createSpeedControls()
        this.startWaveSystem()
    }

    public update(): void {
        this.goldText!.setText(`Gold: ${this.gold}`)
        this.waveText!.setText(`Wave: ${this.currentWave}/${this.maxWaves}`)

        // Очищаем мёртвых врагов из массива
        this.enemies = this.enemies.filter(enemy => enemy.isAlive() && enemy.active)

        // Обновляем с учётом скорости игры
        for (let i = 0; i < this.gameSpeed; i++) {
            this.enemies.forEach(enemy => enemy.update())
            this.towers.forEach(tower => tower.update(this.enemies))
            this.buildings.forEach(building => building.update())
        }
        this.buttons.forEach(button => button.update())
    }

    public getGameSpeed(): number {
        return this.gameSpeed
    }

    private spawnWave(): void {
        const rawCount = ENEMIES_PER_WAVE + (this.currentWave - 1) * 2
        const baseCount = Math.ceil(rawCount * this.enemyMultiplier)
        let offset = 0

        // Обычные зомби - всегда есть
        const normalCount = Math.ceil(baseCount * 0.4)
        const normalZombies = ZombieEnemy.spawn(normalCount, this)
        this.enemies.push(...normalZombies)
        offset += normalCount

        // Женские зомби - всегда есть
        const femaleCount = Math.ceil(baseCount * 0.3)
        const femaleZombies = FemaleZombieEnemy.spawn(femaleCount, this, offset)
        this.enemies.push(...femaleZombies)
        offset += femaleCount

        // Быстрые зомби - появляются с 3 волны (или раньше на сложных уровнях)
        const fastWaveThreshold = Math.ceil(3 / this.enemyMultiplier)
        if (this.currentWave >= fastWaveThreshold) {
            const fastCount = Math.ceil(baseCount * 0.2)
            const fastZombies = FastZombie.spawn(fastCount, this, offset)
            this.enemies.push(...fastZombies)
            offset += fastCount
        }

        // Танки - появляются с 5 волны (или раньше на сложных уровнях)
        const tankWaveThreshold = Math.ceil(5 / this.enemyMultiplier)
        if (this.currentWave >= tankWaveThreshold) {
            const tankCount = Math.max(1, Math.floor(this.currentWave / 3))
            const tankZombies = TankZombie.spawn(tankCount, this, offset)
            this.enemies.push(...tankZombies)
            offset += tankCount
        }

        // Бронированные зомби - появляются с 4 волны
        const armorWaveThreshold = Math.ceil(4 / this.enemyMultiplier)
        if (this.currentWave >= armorWaveThreshold) {
            const armorCount = Math.max(1, Math.floor(baseCount * 0.15))
            const armoredZombies = ArmoredZombie.spawn(armorCount, this, offset)
            this.enemies.push(...armoredZombies)
            offset += armorCount
        }

        // Летающие враги - появляются с 2 волны
        const flyWaveThreshold = Math.ceil(2 / this.enemyMultiplier)
        if (this.currentWave >= flyWaveThreshold) {
            const flyCount = Math.max(1, Math.floor(baseCount * 0.2))
            const flyingEnemies = FlyingEnemy.spawn(flyCount, this, offset)
            this.enemies.push(...flyingEnemies)
            offset += flyCount
        }

        // Босс - появляется на последних волнах
        const bossWave1 = Math.floor(this.maxWaves * 0.8)
        const bossWave2 = this.maxWaves
        if (this.currentWave === bossWave1 || this.currentWave === bossWave2) {
            const boss = BossZombie.spawn(this)
            this.enemies.push(boss)
        }
    }

    private startWaveSystem(): void {
        this.waveTimer = window.setInterval(() => {
            if (this.currentWave >= this.maxWaves) {
                clearInterval(this.waveTimer)
                this.showVictory()
                return
            }
            this.currentWave++
            this.spawnWave()
        }, WAVE_INTERVAL)
    }

    private showVictory(): void {
        // Сохраняем прогресс - 3 звезды за победу
        saveLevelProgress(this.levelId, 3)

        this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x000000, 0.7)
            .setOrigin(0, 0)
            .setDepth(100)

        this.add.text(WIDTH / 2, HEIGHT / 2 - 50, 'VICTORY!', {
            color: '#ffd700',
            fontSize: '80px',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 5,
        })
            .setOrigin(0.5)
            .setDepth(101)

        // Звёзды
        this.add.text(WIDTH / 2, HEIGHT / 2 + 30, '★ ★ ★', {
            color: '#ffff00',
            fontSize: '48px',
        })
            .setOrigin(0.5)
            .setDepth(101)

        this.add.text(WIDTH / 2, HEIGHT / 2 + 100, `Level ${this.levelId} Complete!`, {
            color: '#fff',
            fontSize: '32px',
        })
            .setOrigin(0.5)
            .setDepth(101)

        // Кнопка назад
        const backBtn = this.add.text(WIDTH / 2, HEIGHT / 2 + 180, 'Back to Levels', {
            color: '#ffffff',
            fontSize: '28px',
            backgroundColor: '#336633',
            padding: { x: 30, y: 15 },
        })
            .setOrigin(0.5)
            .setDepth(101)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => {
                if (this.waveTimer) clearInterval(this.waveTimer)
                this.sound.stopAll()
                this.scene.start(scene.LevelSelectScene)
            })
            .on('pointerover', () => backBtn.setStyle({ backgroundColor: '#448844' }))
            .on('pointerout', () => backBtn.setStyle({ backgroundColor: '#336633' }))
    }

    private addClickEventForTowerButtons(): void {
        this.buttons.forEach(btn => {
            btn.onClick(() => this.handleTowerButtonClickEvent(btn))
        })
    }

    private handleTowerButtonClickEvent(btn: Button): void {
        if (btn instanceof ArrowTowerButton) {
            this.selectedBuilding = 'arrow'
        } else if (btn instanceof MagicTowerButton) {
            this.selectedBuilding = 'magic'
        } else if (btn instanceof CannonTowerButton) {
            this.selectedBuilding = 'cannon'
        } else if (btn instanceof IceTowerButton) {
            this.selectedBuilding = 'ice'
        } else if (btn instanceof FireTowerButton) {
            this.selectedBuilding = 'fire'
        } else if (btn instanceof GoldFarmButton) {
            this.selectedBuilding = 'goldFarm'
        }
        this.events.emit(events.togglePlaceholderVisibility)
    }

    private placeRefreshButton(): void {
        this.refreshButton = this.add.image(WIDTH - 250, 50, 'refresh')

        this.refreshButton.setInteractive()

        this.refreshButton.on('pointerdown', this.restartScene, this)
        this.refreshButton.on('pointerover', this.scaleUpRefreshButton, this)
        this.refreshButton.on('pointerout', this.scaleDownRefreshButton, this)
    }

    private scaleUpRefreshButton(): void {
        if (!this.refreshButton) {
            return
        }

        this.sound.play('buttonHover', { volume: 0.3 })
        this.refreshButton.setScale(1.1)
    }

    private scaleDownRefreshButton(): void {
        if (!this.refreshButton) {
            return
        }

        this.sound.play('buttonHover', { volume: 0.3 })
        this.refreshButton.setScale(1)
    }


    private restartScene(): void {
        this.sound.stopAll()
        this.removeAllEvents()
        if (this.waveTimer) {
            clearInterval(this.waveTimer)
        }
        this.scene.restart()
    }

    private removeAllEvents(): void {
        for (const event in events) {
            const key = event as keyof typeof events
            this.events.off(events[key])
        }
    }

    private handlePlaceholderClicks(): void {
        this.placeholders.forEach(placeholder => {
            placeholder.onClick(() => this.buildStructure(placeholder))
        })
    }

    private buildStructure(placeholder: Placeholder): void {
        const price = this.getSelectedPrice()
        if (this.gold < price) {
            return
        }

        this.sound.play('buildingCompletedSound', { volume: 0.5 })

        if (this.selectedBuilding === 'arrow') {
            const tower = ArrowTower.spawn(this, placeholder.x, placeholder.y, this.enemies)
            this.towers.push(tower)
            this.events.emit(events.towerIsPlaced, tower.price)
        } else if (this.selectedBuilding === 'magic') {
            const tower = MagicTower.spawn(this, placeholder.x, placeholder.y, this.enemies)
            this.towers.push(tower)
            this.events.emit(events.towerIsPlaced, tower.price)
        } else if (this.selectedBuilding === 'cannon') {
            const tower = CannonTower.spawn(this, placeholder.x, placeholder.y, this.enemies)
            this.towers.push(tower)
            this.events.emit(events.towerIsPlaced, tower.price)
        } else if (this.selectedBuilding === 'ice') {
            const tower = IceTower.spawn(this, placeholder.x, placeholder.y, this.enemies)
            this.towers.push(tower)
            this.events.emit(events.towerIsPlaced, tower.price)
        } else if (this.selectedBuilding === 'fire') {
            const tower = FireTower.spawn(this, placeholder.x, placeholder.y, this.enemies)
            this.towers.push(tower)
            this.events.emit(events.towerIsPlaced, tower.price)
        } else if (this.selectedBuilding === 'goldFarm') {
            const farm = GoldFarm.spawn(this, placeholder.x, placeholder.y)
            this.buildings.push(farm)
            this.events.emit(events.buildingPlaced, farm.price)
        }

        this.events.emit(events.togglePlaceholderVisibility)
        placeholder.destroy()
    }

    private getSelectedPrice(): number {
        switch (this.selectedBuilding) {
            case 'arrow': return ArrowTower.price
            case 'magic': return MagicTower.price
            case 'cannon': return CannonTower.price
            case 'ice': return IceTower.price
            case 'fire': return FireTower.price
            case 'goldFarm': return GoldFarm.price
            default: return 999999
        }
    }

    private displayGold(): void {
        this.add.rectangle(115, 35, 220, 60, 0x000000, 0.5)

        this.goldText = this.add.text(20, 18, `Gold: ${this.gold}`, {
            color: '#fff',
            fontSize: '33px',
        })
            .setDepth(1)
    }

    private displayWave(): void {
        this.add.rectangle(130, 95, 250, 50, 0x000000, 0.5)

        this.waveText = this.add.text(20, 78, `Wave: ${this.currentWave}/${this.maxWaves}`, {
            color: '#ff6600',
            fontSize: '28px',
        })
            .setDepth(1)
    }

    private createSpeedControls(): void {
        // Фон для кнопок скорости
        this.add.rectangle(WIDTH - 120, 40, 200, 50, 0x000000, 0.5)

        const speeds = [1, 2, 3]
        const startX = WIDTH - 200

        speeds.forEach((speed, index) => {
            const btn = this.add.text(startX + index * 60, 25, `x${speed}`, {
                color: speed === this.gameSpeed ? '#00ff00' : '#ffffff',
                fontSize: '24px',
                backgroundColor: speed === this.gameSpeed ? '#004400' : '#333333',
                padding: { x: 10, y: 5 },
            })
                .setDepth(10)
                .setInteractive({ useHandCursor: true })
                .on('pointerdown', () => this.setGameSpeed(speed))
                .on('pointerover', () => {
                    if (speed !== this.gameSpeed) {
                        btn.setStyle({ backgroundColor: '#555555' })
                    }
                })
                .on('pointerout', () => {
                    if (speed !== this.gameSpeed) {
                        btn.setStyle({ backgroundColor: '#333333' })
                    }
                })

            this.speedButtons.push(btn)
        })
    }

    private setGameSpeed(speed: number): void {
        this.gameSpeed = speed
        this.time.timeScale = speed
        this.tweens.timeScale = speed
        this.physics.world.timeScale = 1 / speed // physics использует обратную шкалу

        // Обновляем визуал кнопок
        this.speedButtons.forEach((btn, index) => {
            const btnSpeed = index + 1
            if (btnSpeed === speed) {
                btn.setStyle({ color: '#00ff00', backgroundColor: '#004400' })
            } else {
                btn.setStyle({ color: '#ffffff', backgroundColor: '#333333' })
            }
        })

        // Звуковой фидбек
        this.sound.play('buttonClick', { volume: 0.3 })
    }

    private listenForGoldEvents(): void {
        this.events.on(events.enemyKilled, this.increaseGold, this)
        this.events.on(events.towerIsPlaced, this.decreaseGold, this)
        this.events.on(events.goldGenerated, this.increaseGold, this)
        this.events.on(events.buildingPlaced, this.decreaseGold, this)
        this.events.on(events.towerUpgradeRequested, this.handleTowerUpgrade, this)
        this.events.on(events.buildingUpgradeRequested, this.handleBuildingUpgrade, this)
        this.events.on(events.towerSold, this.handleTowerSell, this)
    }

    private handleTowerSell(tower: Tower): void {
        const sellValue = tower.sellValue

        // Показываем +gold
        const goldText = this.add.text(tower.x, tower.y - 80, `+${sellValue}g`, {
            color: '#ffff00',
            fontSize: '24px',
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 3,
        }).setOrigin(0.5)

        this.tweens.add({
            targets: goldText,
            y: tower.y - 120,
            alpha: 0,
            duration: 1000,
            onComplete: () => goldText.destroy(),
        })

        // Добавляем золото
        this.gold += sellValue

        // Удаляем башню из массива
        this.towers = this.towers.filter(t => t !== tower)

        // Анимация продажи
        tower.sell()

        // Звук
        this.sound.play('buttonClick', { volume: 0.5 })
    }

    private handleTowerUpgrade(tower: Tower): void {
        const cost = tower.upgradeCost

        if (this.gold < cost) {
            // Недостаточно золота - показываем предупреждение
            const warningText = this.add.text(tower.x, tower.y - 100, 'Not enough gold!', {
                color: '#ff0000',
                fontSize: '18px',
                fontStyle: 'bold',
                stroke: '#000',
                strokeThickness: 2,
            }).setOrigin(0.5)

            this.tweens.add({
                targets: warningText,
                y: tower.y - 130,
                alpha: 0,
                duration: 1000,
                onComplete: () => warningText.destroy(),
            })
            return
        }

        this.gold -= cost
        tower.upgrade()
    }

    private handleBuildingUpgrade(building: GoldFarm): void {
        const cost = building.upgradeCost

        if (this.gold < cost) {
            const warningText = this.add.text(building.x, building.y - 100, 'Not enough gold!', {
                color: '#ff0000',
                fontSize: '18px',
                fontStyle: 'bold',
                stroke: '#000',
                strokeThickness: 2,
            }).setOrigin(0.5)

            this.tweens.add({
                targets: warningText,
                y: building.y - 130,
                alpha: 0,
                duration: 1000,
                onComplete: () => warningText.destroy(),
            })
            return
        }

        this.gold -= cost
        building.upgrade()
    }

    private increaseGold(amount: number): void {
        this.gold += amount
    }

    private decreaseGold(amount: number): void {
        this.gold -= amount
        // Защита от отрицательного золота
        if (this.gold < 0) {
            this.gold = 0
        }
    }
}
